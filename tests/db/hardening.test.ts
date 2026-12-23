import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import pg from 'pg';
import { startDatabase } from '../support/pg.mjs';

// Each negative case here fails against the schema before 20261222000005_hardening.sql.
let owner: pg.Pool;   // database owner: fixtures and assertions only
let app: pg.Pool;     // the recommended least-privilege login (orindle_app)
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
async function user(role?: string) {
  const [u] = await q('insert into auth.users(email, email_confirmed_at) values ($1, now()) returning id', [`hardening${++n}@example.test`]);
  if (role) await q('insert into public.staff_members(user_id, role) values ($1,$2)', [u!.id, role]);
  return { id: u!.id as string, email: `hardening${n}@example.test`, aal: role ? 'aal2' : 'aal1' };
}
type U = Awaited<ReturnType<typeof user>>;
const content = (extra: object = {}) => ({ title: 'Synthetic test lamp', description: 'A synthetic fixture used only by automated tests.', category: 'furniture', price_type: 'fixed', price_paise: 50000, condition: 'used', state: 'Maharashtra', city: 'Pune', pin_code: '411001', ...extra });
const save = async (u: U, id: string | null = null, extra: object = {}) => (await as(u, 'select public.save_listing($1,$2) as id', [id, content(extra)]))[0]!.id as string;
const photo = async (u: U, listing: string) => {
  const paths = [`${u.id}/${listing}/${++n}.webp`, `${u.id}/${listing}/${n}-t.webp`];
  await as('worker', 'select private.reserve_upload($1,$2)', paths);
  return (await as('worker', 'select private.attach_image($1,$2,$3,$4,10,10,100) as id', [u.id, listing, ...paths]))[0]!.id as string;
};
const row = async (id: string) => (await q('select * from public.listings where id = $1', [id]))[0]!;
const move = (u: U, id: string, action: string) => as(u, 'select public.listing_transition($1,$2)', [id, action]);
const approve = async (id: string, staff = admin) => as(staff, "select public.admin_moderate($1,'approve','',$2)", [id, (await row(id)).version]);
async function published(u: U, extra: object = {}) {
  const id = await save(u, null, extra); await photo(u, id); await move(u, id, 'submit'); await approve(id); return id;
}
const days = (value: number | null) => as(admin, "select public.admin_set_setting('listing_duration_days',$1,'synthetic reason')", [value]);

let admin: U;
before(async () => {
  const db = await startDatabase(54331);
  stop = db.stop;
  owner = new pg.Pool({ connectionString: db.url, max: 5 });
  await owner.query("alter role orindle_app login password 'test-only'");
  app = new pg.Pool({ connectionString: db.url.replace('postgres:postgres@', 'orindle_app:test-only@'), max: 20 });
  for (const pool of [owner, app]) pool.on('error', (error) => console.error('test pool', error.message));
  admin = await user('administrator');
}, { timeout: 120_000 });
after(async () => { await app?.end(); await owner?.end(); await stop?.(); });

test('the app login holds nothing itself and the worker role is narrow', async () => {
  await fails(app.query('select * from public.private_contacts'), /permission denied/);
  await fails(app.query("select private.hit_rate_limit('x',1,1)"), /permission denied/);
  await fails(app.query('set role service_role'), /permission denied/);
  await fails(app.query('set role postgres'), /permission denied/);
  const [attrs] = await q("select rolsuper, rolbypassrls, rolinherit from pg_roles where rolname = 'orindle_worker'");
  assert.deepEqual(attrs, { rolsuper: false, rolbypassrls: false, rolinherit: false });
  for (const table of ['public.private_contacts', 'public.listings', 'public.email_outbox', 'public.audit_log', 'private.storage_deletions'])
    await fails(as('worker', `select * from ${table}`), /permission denied/);
  // The worker executes only named functions: payment appliers are granted, attempt lifecycle is not.
  assert.equal((await as<{ r: string }>('worker', "select private.apply_payment_event('t','e','s',$1,'payment_succeeded',49900,'INR',now(),now(),'i') as r", [admin.id]))[0]!.r, 'unknown_subscription');
  await fails(as('worker', "select public.start_subscription_attempt($1,'test','plan_x')", [admin.id]), /permission denied/);
  await fails(as('worker', "select public.admin_set_setting('listing_duration_days',1,'synthetic reason')"), /permission denied/);
});

test('staff capabilities need a second factor, for reads as well as writes', async () => {
  const single = { ...admin, aal: 'aal1' };
  await fails(as(single, "select public.admin_set_setting('listing_duration_days',30,'synthetic reason')"), /ORD:mfa_required/);
  await fails(as(single, 'select public.admin_overview()'), /ORD:mfa_required/);
  await days(30); await days(null);
  assert.equal((await as(single, 'select * from public.audit_log')).length, 0);
  assert.ok((await as(admin, 'select * from public.audit_log')).length > 0);
});

test('nothing publishes until a listing duration is configured', async () => {
  const seller = await user();
  const id = await save(seller); await photo(seller, id); await move(seller, id, 'submit');
  await fails(approve(id), /ORD:not_configured/);
  assert.equal((await row(id)).status, 'pending_review');
  await fails(days(9999), /ORD:invalid_value/);
  await days(30);
  await approve(id);
  assert.ok((await row(id)).expires_at > new Date());
});

test('price, price type, state and PIN changes go back to review', async () => {
  const seller = await user();
  for (const change of [{ price_paise: 1 }, { price_type: 'negotiable' }, { state: 'Goa' }, { pin_code: '411002' }]) {
    const id = await published(seller);
    await save(seller, id, change);
    assert.equal((await row(id)).status, 'pending_review', JSON.stringify(change));
  }
});

test('photo removal, cover change and late uploads invalidate the reviewed version', async () => {
  const seller = await user();
  const removed = await published(seller);
  let image = (await q('select id from public.listing_images where listing_id=$1', [removed]))[0]!.id;
  await photo(seller, removed); await approve(removed);
  await as(seller, 'select public.remove_listing_image($1)', [image]);
  assert.equal((await row(removed)).status, 'pending_review');

  const cover = await published(seller);
  image = await photo(seller, cover); await approve(cover);
  await as(seller, 'select public.make_cover_image($1)', [image]);
  assert.equal((await row(cover)).status, 'pending_review');

  // A moderator opened the listing, then the seller added a photo: that approval must conflict.
  const seen = (await row(cover)).version;
  await photo(seller, cover);
  await fails(as(admin, "select public.admin_moderate($1,'approve','',$2)", [cover, seen]), /ORD:conflict/);
});

test('expired listings disappear at once and cannot be resumed or contacted', async () => {
  const seller = await user(), buyer = await user();
  const id = await published(seller), paused = await published(seller);
  await move(seller, paused, 'pause');
  await q("update public.listings set expires_at = now() - interval '1 minute' where id = any($1)", [[id, paused]]);
  assert.equal((await as(null, 'select id from public.listings where id=$1', [id])).length, 0);
  await fails(as(buyer, "select public.create_enquiry($1,'Is this still available today?','email',null)", [id]), /ORD:not_found/);
  await fails(as(buyer, 'select public.set_favourite($1,true)', [id]), /ORD:not_found/);
  await move(seller, paused, 'resume');
  assert.equal((await row(paused)).status, 'pending_review');
});

test('a deactivated category keeps live pages but refuses new approvals', async () => {
  const seller = await user();
  const live = await published(seller, { category: 'kids' });
  const waiting = await save(seller, null, { category: 'kids' }); await photo(seller, waiting); await move(seller, waiting, 'submit');
  await as(admin, "select public.admin_upsert_category('kids','Kids',false,'synthetic reason')");
  assert.equal((await as(null, 'select l.id from public.listings l join public.categories c on c.slug = l.category_slug where l.id=$1', [live])).length, 1);
  await fails(save(seller, null, { category: 'kids' }), /ORD:invalid_category/);
  await fails(approve(waiting), /ORD:invalid_category/);
  const [entry] = await q("select after from public.audit_log where action='category.save' order by id desc limit 1");
  assert.equal(entry!.after.affected_listings, 2);
});

test('parallel requests cannot exceed the draft or Premium listing limits', async () => {
  const drafts = await user();
  const results = await Promise.allSettled(Array.from({ length: 26 }, () => save(drafts)));
  assert.equal(results.filter((r) => r.status === 'fulfilled').length, 20);

  const premium = await user();
  await q("insert into public.subscriptions(user_id, provider, status, current_period_end) values ($1,'test','active',now() + interval '1 day')", [premium.id]);
  const ids: string[] = [];
  for (let i = 0; i < 34; i++) {
    const id = await save(premium); await photo(premium, id); ids.push(id);
    await q("update public.listings set status='archived' where id=$1", [id]);
  }
  await q("update public.listings set status='draft' where id = any($1)", [ids]);
  const submitted = await Promise.allSettled(ids.map((id) => move(premium, id, 'submit')));
  assert.equal(submitted.filter((r) => r.status === 'fulfilled').length, 30);
});

test('parallel moderation of one version succeeds exactly once', async () => {
  const seller = await user(), second = await user('moderator');
  const id = await save(seller); await photo(seller, id); await move(seller, id, 'submit');
  const version = (await row(id)).version;
  const results = await Promise.allSettled([admin, second].map((s) => as(s, "select public.admin_moderate($1,'approve','',$2)", [id, version])));
  assert.equal(results.filter((r) => r.status === 'fulfilled').length, 1);
});

test('object deletions are queued transactionally and abandoned uploads are swept', async () => {
  const seller = await user();
  const id = await save(seller);
  const image = await photo(seller, id);
  assert.equal((await q('select * from private.storage_deletions')).filter((r) => r.path.includes(id)).length, 0);
  await as('worker', "select private.reserve_upload('abandoned/a.webp','abandoned/a-t.webp')");
  await as(seller, 'select public.remove_listing_image($1)', [image]);
  const claimed = (await as('worker', 'select * from private.claim_deletions(100)')).map((r) => r.path as string);
  assert.equal(claimed.filter((p) => p.includes(id)).length, 2);
  assert.ok(!claimed.includes('abandoned/a.webp'), 'a reservation is not swept while the upload may still be running');
  assert.equal((await as('worker', 'select * from private.claim_deletions(100)')).length, 0, 'claimed rows back off');
  await q("update private.storage_deletions set not_before = now() where path like 'abandoned/%'");
  assert.equal((await as('worker', 'select * from private.claim_deletions(100)')).length, 2);
});

test('delivery state does not depend on webhook order and negative states are sticky', async () => {
  await q('delete from public.email_outbox');
  const queue = async () => { await q("insert into public.email_outbox(template, recipient, dedupe_key) values ('t','x@example.test',$1)", [`k${++n}`]); return (await as('worker', 'select id from private.claim_outbox(1)'))[0]!.id as string; };
  const status = async (id: string) => (await q('select status, last_error from public.email_outbox where id=$1', [id]))[0]!;
  const event = (type: string, provider: string) => as('worker', 'select private.apply_email_event($1,$2,$3)', [`evt${++n}`, type, provider]);

  const early = await queue();
  await event('email.delivered', 'prov-early');
  await as('worker', "select private.finish_outbox($1,'prov-early',null)", [early]);
  assert.equal((await status(early)).status, 'delivered');

  await event('email.complained', 'prov-early');
  await event('email.bounced', 'prov-early');
  await event('email.delivered', 'prov-early');
  assert.equal((await status(early)).status, 'complained');

  const anonymous = await queue();
  await as('worker', 'select private.finish_outbox($1,null,null)', [anonymous]);
  assert.deepEqual(await status(anonymous), { status: 'queued', last_error: 'missing_provider_id' });
});

test('refunding an old invoice does not remove a newer paid period', async () => {
  const u = await user();
  await q("insert into public.subscriptions(user_id, provider, provider_subscription_id) values ($1,'test','sub_h')", [u.id]);
  const event = async (id: string, kind: string, invoice: string, end: string | null, amount = 49900) => (await q(
    "select private.apply_payment_event('test',$1,'sub_h',$2,$3,$4,'INR',now(),now() + $5::interval,$6) as r", [id, u.id, kind, amount, end, invoice]))[0]!.r;
  const plan = async () => (await as(u, 'select plan from public.my_plan()'))[0]!.plan;
  assert.equal(await event('r0', 'refund_succeeded', 'old', null), 'unknown_invoice');
  assert.equal(await event('p1', 'payment_succeeded', 'old', '10 days'), 'processed');
  assert.equal(await event('p2', 'payment_succeeded', 'new', '40 days'), 'processed');
  assert.equal(await event('p2b', 'payment_succeeded', 'new', '40 days'), 'duplicate');
  assert.equal(await event('r0', 'refund_succeeded', 'old', null), 'processed', 'an early refund is retryable');
  assert.equal(await plan(), 'premium');
  assert.equal(await event('r1', 'refund_succeeded', 'new', null, 10000), 'processed');
  assert.equal(await plan(), 'premium', 'a partial refund keeps the period');
  assert.equal(await event('r2', 'refund_succeeded', 'new', null, 49900), 'amount_mismatch');
  assert.equal(await event('r3', 'refund_succeeded', 'new', null, 39900), 'processed');
  assert.equal(await plan(), 'free');
});

test('erasure needs a request, respects legal holds and keeps financial records', async () => {
  const seller = await user(), buyer = await user(), moderator = await user('moderator');
  const id = await published(seller);
  await as(buyer, "select public.create_enquiry($1,'A synthetic private message.','email',null)", [id]);
  const erase = (who: U = admin) => as(who, "select public.admin_erase_account($1,'synthetic reason')", [buyer.id]);
  await fails(erase(moderator), /ORD:forbidden/);
  await fails(erase({ ...admin, aal: 'aal1' }), /ORD:mfa_required/);
  await fails(erase(), /ORD:no_request/);
  await as('worker', "select private.submit_ticket('privacy',$1,'Synthetic',$2,'Erase me','Please erase my synthetic account.')", [buyer.id, buyer.email]);
  await as(admin, "select public.admin_set_legal_hold($1,true,'synthetic reason')", [buyer.id]);
  await fails(erase(), /ORD:legal_hold/);
  await as(admin, "select public.admin_set_legal_hold($1,false,'synthetic reason')", [buyer.id]);
  await erase();
  assert.deepEqual((await q('select message, reply_contact from public.enquiries where buyer_id=$1', [buyer.id]))[0], { message: '[erased on request]', reply_contact: '[erased]' });
  assert.match((await q('select username from public.profiles where id=$1', [buyer.id]))[0]!.username, /^deleted-/);
  await as('worker', "select private.submit_ticket('privacy',$1,'Synthetic',$2,'Erase me','Please erase my synthetic account.')", [seller.id, seller.email]);
  await as(admin, "select public.admin_erase_account($1,'synthetic reason')", [seller.id]);
  assert.deepEqual(await q('select status, title from public.listings where id=$1', [id]), [{ status: 'archived', title: 'Removed listing' }]);
  assert.equal((await q('select 1 from public.listing_images where listing_id=$1', [id])).length, 0);
});

test('an approved policy version gates posting until accepted; drafts cannot be approved', async () => {
  const u = await user();
  await fails(q("insert into public.policy_versions values ('2027-01-draft', repeat('a',64), now(), 'Synthetic Approver')"), /check constraint/);
  await q("insert into public.policy_versions values ('test-v1', repeat('a',64), now(), 'Synthetic Approver')");
  await fails(save(u), /ORD:consent_required/);
  await fails(as(u, "select public.accept_policy('other')"), /ORD:conflict/);
  await fails(as(u, "insert into public.policy_versions values ('x-v2', repeat('b',64), now(), 'Me again')"), /permission denied/);
  await as(u, "select public.accept_policy('test-v1')");
  await save(u);
  assert.equal((await q('select marketing_consent from public.private_contacts where user_id=$1', [u.id]))[0]!.marketing_consent, false);
  await q('delete from public.policy_versions');
});

test('a maintenance lease stops overlapping runs', async () => {
  const begin = async () => (await as('worker', "select private.begin_run('maintenance') as ok"))[0]!.ok;
  assert.equal(await begin(), true);
  assert.equal(await begin(), false);
  await as('worker', "select private.finish_run('maintenance','{}')");
  assert.equal(await begin(), true);
});
