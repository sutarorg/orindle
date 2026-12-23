import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import pg from 'pg';
import { startDatabase } from '../support/pg.mjs';

let pool: pg.Pool;
let stop: () => Promise<void>;
type Who = string | null | 'service';
// Staff sessions have passed their second factor unless a test says otherwise.
const staffIds = new Set<string>();

async function as<T extends pg.QueryResultRow = pg.QueryResultRow>(who: Who, sql: string, params: unknown[] = [], aal?: 'aal1' | 'aal2'): Promise<T[]> {
  const client = await pool.connect();
  try {
    await client.query('begin');
    if (who !== 'service') {
      await client.query(who ? 'set local role authenticated' : 'set local role anon');
      await client.query("select set_config('request.jwt.claims', $1, true)", [who ? JSON.stringify({ sub: who, role: 'authenticated', aal: aal ?? (staffIds.has(who) ? 'aal2' : 'aal1') }) : '{}']);
    }
    const { rows } = await client.query<T>(sql, params);
    await client.query('commit');
    return rows;
  } catch (error) { await client.query('rollback'); throw error; } finally { client.release(); }
}
const fails = (promise: Promise<unknown>, pattern: RegExp) => assert.rejects(promise, pattern);
let n = 0;
async function user(verified = true, role?: string) {
  const [row] = await as<{ id: string }>('service', 'insert into auth.users(email, email_confirmed_at, raw_user_meta_data) values ($1, $2, $3) returning id',
    [`synthetic${++n}@example.test`, verified ? new Date() : null, { display_name: `Test ${n}` }]);
  if (role) { await as('service', 'insert into public.staff_members(user_id, role) values ($1,$2)', [row!.id, role]); staffIds.add(row!.id); }
  return row!.id;
}
const content = (extra: object = {}) => ({ title: 'Synthetic test chair', description: 'A synthetic fixture used only by automated tests.', category: 'furniture', price_type: 'fixed', price_paise: 50000, condition: 'used', state: 'Maharashtra', city: 'Pune', ...extra });
const save = async (owner: string, id: string | null = null, extra: object = {}) => (await as<{ id: string }>(owner, 'select public.save_listing($1,$2) as id', [id, content(extra)]))[0]!.id;
const photo = (owner: string, listing: string) => as<{ id: string }>('service', 'select private.attach_image($1,$2,$3,$4,10,10,100) as id', [owner, listing, `${owner}/${listing}/${++n}.webp`, `${owner}/${listing}/${n}-t.webp`]);
const move = (who: string, listing: string, action: string) => as(who, 'select public.listing_transition($1,$2)', [listing, action]);
const version = async (id: string) => (await as<{ version: number; status: string }>('service', 'select version, status from public.listings where id = $1', [id]))[0]!;
const moderate = async (staff: string, id: string, decision: string, reason = 'synthetic reason') => as(staff, 'select public.admin_moderate($1,$2,$3,$4)', [id, decision, reason, (await version(id)).version]);
async function published(owner: string, staff: string) {
  const id = await save(owner); await photo(owner, id); await move(owner, id, 'submit'); await moderate(staff, id, 'approve'); return id;
}

let seller: string, other: string, admin: string, support: string;
before(async () => {
  const db = await startDatabase(54329);
  stop = db.stop;
  pool = new pg.Pool({ connectionString: db.url, max: 20 });
  pool.on('error', (error) => console.error('test pool', error.message));
  [seller, other, admin, support] = [await user(), await user(), await user(true, 'administrator'), await user(true, 'support')];
  await as('service', "insert into public.platform_settings(key, value) values ('listing_duration_days', '30')");
}, { timeout: 120_000 });
after(async () => { await pool?.end(); await stop?.(); });

test('a new account gets a private profile; unverified users cannot write', async () => {
  const unverified = await user(false);
  await fails(save(unverified), /ORD:unverified/);
  assert.equal((await as(unverified, 'select * from public.private_contacts')).length, 1);
});

test('two users: drafts, contacts and images are isolated, and direct table writes are denied', async () => {
  const id = await save(seller); await photo(seller, id);
  for (const who of [other, null]) {
    assert.equal((await as(who, 'select id from public.listings where id=$1', [id])).length, 0);
    assert.equal((await as(who, 'select id from public.listing_images where listing_id=$1', [id])).length, 0);
  }
  assert.equal((await as(other, 'select * from public.private_contacts where user_id=$1', [seller])).length, 0);
  assert.equal((await as(other, 'select * from public.profiles where id=$1', [seller])).length, 0);
  await fails(save(other, id), /ORD:not_found/);
  await fails(move(other, id, 'submit'), /ORD:not_found/);
  await fails(as(seller, "update public.listings set status='published' where id=$1", [id]), /permission denied/);
  await fails(as(seller, "insert into public.staff_members(user_id, role) values ($1,'administrator')", [seller]), /permission denied/);
  await fails(as(seller, 'select private.attach_image($1,$2,$3,$4,1,1,1)', [seller, id, 'a', 'b']), /permission denied/);
  await fails(as(seller, 'select * from private.reveal_contact($1,$2)', [id, 'x']), /permission denied/);
});

test('public profile projection has no private fields', async () => {
  const rows = await as(null, 'select * from public.public_profiles where id=$1', [seller]);
  assert.deepEqual(Object.keys(rows[0]!).sort(), ['bio', 'city', 'created_at', 'display_name', 'id', 'state', 'storefront', 'username']);
});

test('five-photo ceiling holds under concurrent uploads', async () => {
  const id = await save(seller);
  const results = await Promise.allSettled(Array.from({ length: 9 }, () => photo(seller, id)));
  assert.equal(results.filter((r) => r.status === 'fulfilled').length, 5);
});

test('free quota of 10 active listings holds under concurrent submission', async () => {
  const owner = await user();
  const ids: string[] = [];
  for (let i = 0; i < 14; i++) { const id = await save(owner); await photo(owner, id); ids.push(id); }
  const results = await Promise.allSettled(ids.map((id) => move(owner, id, 'submit')));
  assert.equal(results.filter((r) => r.status === 'fulfilled').length, 10);
  for (const r of results) if (r.status === 'rejected') assert.match(String(r.reason), /ORD:quota_exceeded/);
});

test('moderation requires a capability, a current version, and not your own listing', async () => {
  const id = await save(seller); await photo(seller, id); await move(seller, id, 'submit');
  await fails(moderate(other, id, 'approve'), /ORD:forbidden/);
  await fails(moderate(support, id, 'approve'), /ORD:forbidden/);
  await fails(as(admin, 'select public.admin_moderate($1,$2,$3,$4)', [id, 'approve', '', 999]), /ORD:conflict/);
  await fails(moderate(admin, id, 'reject', ''), /ORD:reason_required/);
  await moderate(admin, id, 'approve');
  assert.equal((await as(null, 'select id from public.listings where id=$1', [id])).length, 1);
  const own = await save(admin); await photo(admin, own); await move(admin, own, 'submit');
  await fails(moderate(admin, own, 'approve'), /ORD:forbidden/);
});

test('changed content and new photos are never public without review', async () => {
  const edited = await published(seller, admin);
  await save(seller, edited, { title: 'A different synthetic title' });
  assert.equal((await version(edited)).status, 'pending_review');

  const paused = await published(seller, admin);
  await move(seller, paused, 'pause');
  await photo(seller, paused);
  assert.equal((await version(paused)).status, 'draft');
  await fails(move(seller, paused, 'resume'), /ORD:invalid_transition/);
});

test('suspension and deactivation cannot be used to skip review', async () => {
  const suspended = await user();
  const pending = await save(suspended); await photo(suspended, pending); await move(suspended, pending, 'submit');
  await as(admin, "select public.admin_set_user_status($1,'suspended','synthetic reason',null)", [suspended]);
  await fails(move(suspended, pending, 'submit'), /ORD:account_inactive/);
  await as(admin, "select public.admin_set_user_status($1,'active','synthetic reason',null)", [suspended]);
  await fails(move(suspended, pending, 'resume'), /ORD:invalid_transition/);

  const leaving = await user();
  const queued = await save(leaving); await photo(leaving, queued); await move(leaving, queued, 'submit');
  const live = await published(leaving, admin);
  await as(leaving, 'select public.deactivate_account()');
  assert.equal((await version(queued)).status, 'draft');
  assert.equal((await version(live)).status, 'paused');
  assert.equal((await as(null, 'select id from public.listings where owner_id=$1', [leaving])).length, 0);
});

test('a removed listing is reinstated as a draft and must be reviewed again', async () => {
  const id = await published(seller, admin);
  await moderate(admin, id, 'remove');
  await fails(save(seller, id), /ORD:not_editable/);
  await moderate(admin, id, 'reinstate');
  assert.equal((await version(id)).status, 'draft');
});

test('enquiries persist once, queue email, and are visible only to the two parties', async () => {
  const id = await published(seller, admin);
  const send = (who: string) => as(who, "select public.create_enquiry($1,'Is this still available today?','email',null) as id", [id]);
  await fails(send(seller), /ORD:own_listing/);
  await send(other);
  await fails(send(other), /ORD:duplicate/);
  assert.equal((await as(seller, 'select id from public.enquiries where listing_id=$1', [id])).length, 1);
  assert.equal((await as(await user(), 'select id from public.enquiries where listing_id=$1', [id])).length, 0);
  assert.equal((await as('service', "select 1 from public.email_outbox where template='new_enquiry'")).length >= 1, true);
});

test('phone is revealed only when the seller opts in', async () => {
  const id = await published(seller, admin);
  const reveal = () => as('service', 'select * from private.reveal_contact($1,$2)', [id, `v${++n}`]);
  const profile = (extra: object) => as(seller, 'select public.update_profile($1)', [{ username: 'synthetic-seller', display_name: 'Synthetic', phone: '+919000000000', ...extra }]);
  await profile({ show_call: false, show_whatsapp: false });
  assert.equal((await reveal()).length, 0);
  await profile({ show_call: true });
  assert.equal((await reveal()).length, 1);
});

test('tickets get a reference; audit log and ledger are append-only and capability-gated', async () => {
  const [t] = await as<{ r: string }>('service', "select private.submit_ticket('grievance',null,'Synthetic','g@example.test','Subject here','A synthetic grievance message.') as r");
  assert.match(t!.r, /^ORD-[0-9A-F]{10}$/);
  assert.equal((await as(other, 'select id from public.support_tickets')).length, 0);
  assert.equal((await as(support, 'select id from public.support_tickets')).length, 1);
  assert.equal((await as(other, 'select id from public.audit_log')).length, 0);
  assert.equal((await as(support, 'select id from public.audit_log')).length, 0);
  assert.ok((await as(admin, 'select id from public.audit_log')).length > 0);
  await fails(as('service', "update public.audit_log set reason='x'"), /ORD:append_only/);
  await fails(as('service', 'delete from public.audit_log'), /ORD:append_only/);
});

test('payments: amount checked, idempotent, out-of-order safe, cancellation keeps the paid period', async () => {
  const buyer = await user();
  await as('service', "insert into public.subscriptions(user_id, provider, provider_subscription_id) values ($1,'test','sub_1')", [buyer]);
  const event = async (id: string, kind: string, at: string, amount = 49900) => (await as<{ r: string }>('service',
    "select private.apply_payment_event('test',$1,'sub_1',$2,$3,$4,'INR',$5,now() + interval '30 days',$6,null) as r", [id, buyer, kind, amount, at, kind === 'payment_failed' ? 'inv_2' : 'inv_1']))[0]!.r;
  const plan = async () => (await as<{ plan: string; quota: number }>(buyer, 'select * from public.my_plan()'))[0]!;
  assert.equal(await event('e0', 'payment_succeeded', '2026-01-02', 100), 'amount_mismatch');
  assert.equal((await plan()).plan, 'free');
  assert.equal(await event('e1', 'payment_succeeded', '2026-01-03'), 'processed');
  assert.equal(await event('e1', 'payment_succeeded', '2026-01-03'), 'duplicate');
  assert.equal(await event('e-old', 'payment_failed', '2026-01-01'), 'stale');
  assert.equal((await plan()).quota, 30);
  await event('e2', 'subscription_cancelled', '2026-01-04');
  await event('e3', 'payment_failed', '2026-01-05');
  assert.equal((await plan()).plan, 'premium');
  await event('e4', 'refund_succeeded', '2026-01-06');
  assert.equal((await plan()).plan, 'free');
  await fails(as('service', 'delete from public.payment_ledger'), /ORD:append_only/);
});

test('email outbox claims once and webhook events are deduplicated', async () => {
  const [a, b] = await Promise.all([1, 2].map(() => as<{ id: string }>('service', 'select id from private.claim_outbox(100)')));
  const ids = [...a!, ...b!].map((r) => r.id);
  assert.equal(new Set(ids).size, ids.length);
  await as('service', 'select private.finish_outbox($1,$2,null)', [ids[0], 'provider-1']);
  const apply = async (id: string, type: string) => (await as<{ r: boolean }>('service', 'select private.apply_email_event($1,$2,$3) as r', [id, type, 'provider-1']))[0]!.r;
  assert.equal(await apply('ev1', 'email.bounced'), true);
  assert.equal(await apply('ev1', 'email.bounced'), false);
  await apply('ev2', 'email.delivered');
  assert.equal((await as<{ status: string }>('service', 'select status from public.email_outbox where id=$1', [ids[0]]))[0]!.status, 'bounced');
});
