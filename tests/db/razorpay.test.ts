import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import pg from 'pg';
import { startDatabase } from '../support/pg.mjs';

// Razorpay bindings: attempts, receipts, plan binding, lifecycle kinds and reconciliation.
let owner: pg.Pool;
let app: pg.Pool;
let stop: () => Promise<void>;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Row = Record<string, any>;
type Who = { id: string; aal?: string } | null | 'worker';

async function as<T extends Row = Row>(who: Who, sql: string, params: unknown[] = []): Promise<T[]> {
  const client = await app.connect();
  try {
    await client.query('begin');
    await client.query(`set local role ${who === 'worker' ? 'orindle_worker' : who ? 'authenticated' : 'anon'}`);
    if (who && who !== 'worker') await client.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: who.id, aal: who.aal ?? 'aal1' })]);
    const { rows } = await client.query(sql, params);
    await client.query('commit');
    return rows as T[];
  } catch (error) { await client.query('rollback'); throw error; } finally { client.release(); }
}
const q = async <T extends Row = Row>(sql: string, params: unknown[] = []) => (await owner.query(sql, params)).rows as T[];
const fails = (p: Promise<unknown>, pattern: RegExp) => assert.rejects(p, pattern);

let n = 0;
async function user() {
  const [u] = await q('insert into auth.users(email, email_confirmed_at) values ($1, now()) returning id', [`razorpay${++n}@example.test`]);
  return { id: u!.id as string };
}
type U = Awaited<ReturnType<typeof user>>;
const idem = async () => (await q<{ id: string }>('select gen_random_uuid() as id'))[0]!.id;

const start = (u: U, key: string, mode = 'test', plan = 'plan_MONTHLY499') =>
  as<{ id: string }>(u, 'select public.start_subscription_attempt($1,$2,$3) as id', [key, mode, plan]);
const attach = (u: U, attempt: string, providerSub: string) =>
  as(u, 'select public.attach_provider_subscription($1,$2)', [attempt, providerSub]);
const apply = (u: U, eventId: string, providerSub: string, kind: string, opts: { amount?: number | null; currency?: string; invoice?: string | null; plan?: string | null; occurred?: Date; periodEnd?: Date | null } = {}) =>
  as<{ r: string }>('worker', 'select private.apply_payment_event($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) as r', [
    'razorpay', eventId, providerSub, u.id, kind, opts.amount ?? null, opts.currency ?? 'INR',
    opts.occurred ?? new Date(), opts.periodEnd === undefined ? new Date(Date.now() + 30 * 864e5) : opts.periodEnd, opts.invoice ?? null, opts.plan ?? 'plan_MONTHLY499',
  ]).then((r) => r[0]!.r);
const planOf = async (u: U) => (await as<{ plan: string }>(u, 'select * from public.my_plan()'))[0]!.plan;
const subRow = async (attempt: string) => (await q('select * from public.subscriptions where id = $1', [attempt]))[0]!;

before(async () => {
  const db = await startDatabase(54332);
  stop = db.stop;
  owner = new pg.Pool({ connectionString: db.url, max: 5 });
  app = new pg.Pool({ connectionString: db.url.replace('postgres:postgres@', 'orindle_app:test-only@'), max: 20 });
  await owner.query("alter role orindle_app login password 'test-only'");
}, { timeout: 120_000 });
after(async () => { await app?.end(); await owner?.end(); await stop?.(); });

test('checkout attempts are idempotent, one open attempt per user, and authenticated-only', async () => {
  const u = await user();
  const key = await idem();
  const [first] = await start(u, key);
  assert.ok(first.id);
  const [again] = await start(u, key);
  assert.equal(again.id, first.id, 'the same idempotency key reuses the attempt');
  const other = await idem();
  await fails(start(u, other), /ORD:subscription_open/);
  await fails(as(null, 'select public.start_subscription_attempt($1,$2,$3)', [await idem(), 'test', 'plan_X']), /permission denied/);
  await fails(as(u, 'select public.start_subscription_attempt($1,$2,$3)', [await idem(), 'sandbox', 'plan_X']), /ORD:invalid/);

  // Two racing clicks: the advisory lock lets exactly one attempt through.
  const racer = await user();
  const results = await Promise.allSettled([start(racer, await idem()), start(racer, await idem())]);
  assert.equal(results.filter((r) => r.status === 'fulfilled').length, 1);
  assert.equal(results.filter((r) => r.status === 'rejected').length, 1);
  assert.match(String((results.find((r) => r.status === 'rejected') as PromiseRejectedResult).reason), /ORD:subscription_open/);
});

test('attaching a provider subscription is owner-bound and conflict-safe', async () => {
  const u = await user();
  const [attempt] = await start(u, await idem());
  await attach(u, attempt.id, 'sub_ATTACH_OK');
  assert.equal((await subRow(attempt.id)).status, 'pending');
  await fails(attach(u, attempt.id, 'sub_AGAIN'), /ORD:subscription_state/);

  const stranger = await user();
  const [theirAttempt] = await start(stranger, await idem());
  await fails(attach(stranger, attempt.id, 'sub_HIJACK'), /ORD:subscription_state/);
  await fails(attach(stranger, theirAttempt.id, 'sub_ATTACH_OK'), /ORD:subscription_conflict/);

  await fails(as(u, 'select public.mark_checkout_verified($1)', [theirAttempt.id]), /ORD:not_found/);
  assert.equal((await subRow(attempt.id)).provider_subscription_id, 'sub_ATTACH_OK', 'failed attempts left the row untouched');
});

test('webhook receipts are durable and idempotent on the provider event id', async () => {
  const detail = JSON.stringify({ event: 'subscription.charged', subscription_id: 'sub_R1' });
  const receive = () => as<{ r: string }>('worker', 'select private.receive_payment_event($1,$2,$3,$4,$5) as r',
    ['razorpay', 'evt_RECEIPT_1', 'subscription.charged', new Date(), detail]).then((r) => r[0]!.r);
  assert.equal(await receive(), 'received');
  assert.equal(await receive(), 'retry', 'a crashed first attempt is retried, not dropped');
  await as('worker', "select private.finish_payment_event($1,$2,$3,$4)", ['razorpay', 'evt_RECEIPT_1', 'ignored', 'test_reason']);
  assert.equal(await receive(), 'duplicate', 'settled events never reprocess');

  await as('worker', 'select private.receive_payment_event($1,$2,$3,$4,$5)', ['razorpay', 'evt_RECEIPT_2', 'subscription.charged', new Date(), detail]);
  await as('worker', 'select private.finish_payment_event($1,$2,$3,$4)', ['razorpay', 'evt_RECEIPT_2', 'failed', 'x'.repeat(200)]);
  const [row] = await q("select status, length(error) as len from private.payment_events where provider_event_id = 'evt_RECEIPT_2'");
  assert.equal(row.status, 'failed');
  assert.equal(row.len, 100, 'errors are truncated');
  assert.equal(await as<{ r: string }>('worker', 'select private.receive_payment_event($1,$2,$3,$4,$5) as r', ['razorpay', 'evt_RECEIPT_2', 'subscription.charged', new Date(), detail]).then((r) => r[0]!.r), 'duplicate');
  await fails(as('worker', 'select private.finish_payment_event($1,$2,$3,$4)', ['razorpay', 'evt_RECEIPT_2', 'processed', 'x']), /ORD:invalid_value/);
  await fails(as(null, 'select private.receive_payment_event($1,$2,$3,$4,$5)', ['razorpay', 'evt_NONE', 't', new Date(), '{}']), /permission denied/);
});

test('mandate authentication never grants Premium; a paid invoice does, exactly once, bound to the plan', async () => {
  const u = await user();
  const [attempt] = await start(u, await idem());
  await attach(u, attempt.id, 'sub_LIFECYCLE');
  assert.equal(await planOf(u), 'free');

  assert.equal(await apply(u, 'evt_auth', 'sub_LIFECYCLE', 'subscription_authenticated'), 'processed');
  assert.equal((await subRow(attempt.id)).status, 'authenticated');
  assert.equal(await planOf(u), 'free', 'authentication without a captured invoice grants nothing');
  assert.equal((await q("select * from public.payment_ledger where provider_event_id = 'evt_auth'")).length, 0);

  assert.equal(await apply(u, 'evt_plan_wrong', 'sub_LIFECYCLE', 'payment_succeeded', { invoice: 'inv_1', plan: 'plan_OTHER' }), 'plan_mismatch');
  assert.equal(await planOf(u), 'free');
  assert.equal(await apply(u, 'evt_amount_wrong', 'sub_LIFECYCLE', 'payment_succeeded', { invoice: 'inv_1', amount: 100 }), 'amount_mismatch');

  assert.equal(await apply(u, 'evt_paid', 'sub_LIFECYCLE', 'payment_succeeded', { invoice: 'inv_1', amount: 49900 }), 'processed');
  assert.equal(await planOf(u), 'premium');
  assert.equal(await apply(u, 'evt_paid_replay', 'sub_LIFECYCLE', 'payment_succeeded', { invoice: 'inv_1', amount: 49900 }), 'duplicate');
  assert.equal((await q("select status from private.payment_events where provider_event_id = 'evt_paid_replay'"))[0]!.status, 'ignored', 'replays are evidence, not failures');

  // A failed renewal keeps the already-paid period until it ends.
  assert.equal(await apply(u, 'evt_failed', 'sub_LIFECYCLE', 'subscription_past_due', { amount: null, invoice: null, occurred: new Date(Date.now() + 60e3) }), 'processed');
  assert.equal((await subRow(attempt.id)).status, 'past_due');
  assert.equal(await planOf(u), 'premium', 'past-due does not revoke an unexpired paid period');
  assert.equal(await apply(u, 'evt_halted_late', 'sub_LIFECYCLE', 'subscription_ended', { occurred: new Date(Date.now() - 3600e3) }), 'stale', 'an old end event cannot roll back newer state');

  assert.equal(await apply(u, 'evt_cancel', 'sub_LIFECYCLE', 'subscription_cancelled', { amount: null, invoice: null, occurred: new Date(Date.now() + 120e3) }), 'processed');
  const row = await subRow(attempt.id);
  assert.equal(row.status, 'cancelled');
  assert.equal(row.cancel_at_period_end, true);
  assert.equal(await planOf(u), 'premium', 'cancellation at period end keeps the paid period');

  assert.equal(await apply(u, 'evt_end', 'sub_LIFECYCLE', 'subscription_ended', { amount: null, invoice: null, occurred: new Date(Date.now() + 180e3) }), 'processed');
  assert.equal(await planOf(u), 'free', 'expiry after the paid period reverts to Free');
});

test('refunds are invoice-scoped: partial keeps the period, full reverses only that invoice', async () => {
  const u = await user();
  const [attempt] = await start(u, await idem());
  await attach(u, attempt.id, 'sub_REFUND');
  await apply(u, 'evt_r1', 'sub_REFUND', 'payment_succeeded', { invoice: 'inv_r1', amount: 49900 });
  await apply(u, 'evt_r2', 'sub_REFUND', 'payment_succeeded', { invoice: 'inv_r2', amount: 49900, occurred: new Date(Date.now() + 60e3) });
  assert.equal(await planOf(u), 'premium');

  assert.equal(await apply(u, 'evt_refund_partial', 'sub_REFUND', 'refund_succeeded', { invoice: 'inv_r1', amount: 10000, periodEnd: null, occurred: new Date(Date.now() + 120e3) }), 'processed');
  assert.equal(await planOf(u), 'premium', 'a partial refund does not revoke the other paid period');
  assert.equal(await apply(u, 'evt_refund_over', 'sub_REFUND', 'refund_succeeded', { invoice: 'inv_r1', amount: 999999, periodEnd: null, occurred: new Date(Date.now() + 180e3) }), 'amount_mismatch');
  assert.equal(await apply(u, 'evt_refund_full', 'sub_REFUND', 'refund_succeeded', { invoice: 'inv_r2', amount: 49900, periodEnd: null, occurred: new Date(Date.now() + 240e3) }), 'processed');
  const [recorded] = await q("select count(*)::int as n from public.payment_ledger where provider_event_id = 'evt_refund_full'");
  assert.equal(recorded.n, 1);
  assert.equal(await as<{ n: string }>('worker', 'select private.invoice_refunded($1) as n', ['inv_r1']).then((r) => r[0]!.n), '10000');
});

test('worker reconciliation: claim, sync, abandoned attempts, and narrow grants', async () => {
  const u = await user();
  const [attempt] = await start(u, await idem());
  await attach(u, attempt.id, 'sub_RECON');
  const claimed = await as<{ id: string; provider_subscription_id: string }>('worker', 'select * from private.claim_payment_recon(5)');
  assert.ok(claimed.some((r) => r.id === attempt.id));
  assert.equal((await as('worker', 'select * from private.claim_payment_recon(5)')).length, 0, 'the 15-minute claim window holds');

  assert.equal((await as<{ r: string }>('worker', 'select private.sync_razorpay_state($1,$2,$3,$4,$5) as r',
    ['sub_RECON', 'live', 'active', null, new Date()]))[0]!.r, 'mode_mismatch', 'a test row never follows live truth');
  const period = new Date(Date.now() + 20 * 864e5);
  assert.equal((await as<{ r: string }>('worker', 'select private.sync_razorpay_state($1,$2,$3,$4,$5) as r',
    ['sub_RECON', 'test', 'halted', period, new Date()]))[0]!.r, 'synced');
  assert.equal((await subRow(attempt.id)).status, 'past_due');
  await as('worker', 'select private.sync_razorpay_state($1,$2,$3,$4,$5)', ['sub_RECON', 'test', 'active', new Date(Date.now() + 40 * 864e5), new Date()]);
  const synced = await subRow(attempt.id);
  assert.equal(synced.status, 'active');
  assert.ok(synced.current_period_end >= period, 'sync extends but never shortens a paid period');

  // An attempt that never reached the provider expires after 24 h and stops blocking the user.
  const v = await user();
  const [stale] = await start(v, await idem());
  await q("update public.subscriptions set created_at = now() - interval '25 hours' where id = $1", [stale.id]);
  await as('worker', 'select private.claim_payment_recon(5)');
  assert.equal((await subRow(stale.id)).status, 'expired');
  const [fresh] = await start(v, await idem());
  assert.ok(fresh.id, 'an expired attempt no longer blocks a new checkout');

  // Grants: the worker runs payment plumbing but never attempt lifecycle; authed users the reverse.
  await fails(as('worker', 'select public.my_subscription()'), /permission denied/);
  await fails(as('worker', 'select public.request_subscription_cancel($1)', [attempt.id]), /permission denied/);
  await fails(as(u, 'select private.receive_payment_event($1,$2,$3,$4,$5)', ['razorpay', 'evt_X', 't', new Date(), '{}']), /permission denied/);
  await fails(as(u, 'select private.apply_payment_event($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)',
    ['razorpay', 'evt_X', 'sub', u.id, 'payment_succeeded', 49900, 'INR', new Date(), null, 'inv', 'plan']), /permission denied/);
  assert.equal((await as<{ r: string }>('worker', "select private.apply_payment_event('razorpay','evt_unknown','sub_none',$1,'payment_succeeded',49900,'INR',now(),now(),'i','p') as r", [u.id]))[0]!.r, 'unknown_subscription');
});

test('cancellation intent is owner-bound and only meaningful with a provider subscription', async () => {
  const u = await user();
  const stranger = await user();
  const [attempt] = await start(u, await idem());
  await fails(as(u, 'select public.request_subscription_cancel($1)', [attempt.id]), /ORD:not_found/);
  await attach(u, attempt.id, 'sub_CANCEL');
  await fails(as(stranger, 'select public.request_subscription_cancel($1)', [attempt.id]), /ORD:not_found/);
  await as(u, 'select public.request_subscription_cancel($1)', [attempt.id]);
  assert.equal((await subRow(attempt.id)).cancel_at_period_end, true);
  await as(u, 'select public.mark_checkout_verified($1)', [attempt.id]);
  assert.ok((await subRow(attempt.id)).checkout_verified_at);
});
