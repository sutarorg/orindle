import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import pg from 'pg';
import { startDatabase } from '../support/pg.mjs';

let pool: pg.Pool;
let stop: () => Promise<void>;
type Who = string | null | 'service';

async function as<T extends pg.QueryResultRow = pg.QueryResultRow>(who: Who, sql: string, params: unknown[] = []): Promise<T[]> {
  const client = await pool.connect();
  try {
    await client.query('begin');
    if (who !== 'service') {
      await client.query(who ? 'set local role authenticated' : 'set local role anon');
      await client.query("select set_config('request.jwt.claims', $1, true)", [who ? JSON.stringify({ sub: who, role: 'authenticated', aal: who === staff ? 'aal2' : 'aal1' }) : '{}']);
    }
    const { rows } = await client.query<T>(sql, params);
    await client.query('commit');
    return rows;
  } catch (error) {
    await client.query('rollback');
    throw error;
  } finally {
    client.release();
  }
}

let seq = 0;
async function makeUser(name: string) {
  const [row] = await as<{ id: string }>(
    'service',
    'insert into auth.users(email, email_confirmed_at, raw_user_meta_data) values ($1, now(), $2) returning id',
    [`acctredesign${++seq}@example.test`, { display_name: name }]
  );
  return row!.id;
}

const listingPayload = (title: string) => ({
  title,
  description: 'Synthetic listing created for account redesign RLS verification.',
  category: 'furniture',
  price_type: 'fixed',
  price_paise: 250000,
  condition: 'used',
  state: 'Maharashtra',
  city: 'Pune',
});

let seller: string, buyer: string, stranger: string, staff: string, liveId: string, pausedId: string, sellerDraftId: string;

before(async () => {
  const db = await startDatabase(54335);
  stop = db.stop;
  pool = new pg.Pool({ connectionString: db.url });
  await pool.query("insert into public.platform_settings(key, value) values ('listing_duration_days', '30'::jsonb) on conflict (key) do update set value = '30'::jsonb");
  seller = await makeUser('Seller One');
  buyer = await makeUser('Buyer Two');
  stranger = await makeUser('Stranger Three');
  staff = await makeUser('Staff Mod');
  await as('service', "insert into public.staff_members(user_id, role) values ($1, 'administrator')", [staff]);

  async function createPublished(owner: string, title: string) {
    const [r] = await as<{ id: string }>(owner, 'select public.save_listing($1,$2) as id', [null, listingPayload(title)]);
    const id = r!.id;
    await as('service', 'select private.attach_image($1,$2,$3,$4,20,20,200)', [owner, id, `${owner}/${id}/1.webp`, `${owner}/${id}/1-t.webp`]);
    await as(owner, "select public.listing_transition($1, 'submit')", [id]);
    const [v] = await as<{ version: number }>('service', 'select version from public.listings where id = $1', [id]);
    await as(staff, "select public.admin_moderate($1,'approve','approved',$2)", [id, v!.version]);
    return id;
  }

  liveId = await createPublished(seller, 'Live study lamp');
  pausedId = await createPublished(seller, 'Paused wooden shelf');

  // Buyer saves both while published; seller then pauses one to verify unavailable-favourite behaviour.
  await as(buyer, 'select public.set_favourite($1, true)', [liveId]);
  await as(buyer, 'select public.set_favourite($1, true)', [pausedId]);
  await as(seller, "select public.listing_transition($1, 'pause')", [pausedId]);

  const [d] = await as<{ id: string }>(seller, 'select public.save_listing($1,$2) as id', [null, listingPayload('Seller private draft')]);
  sellerDraftId = d!.id;
});

after(async () => {
  await pool?.end();
  await stop?.();
});

test('favourites RLS join exposes public fields for live listings and hides non-public details', async () => {
  const rows = await as<{ listing_id: string; live_title: string | null; price_paise: string | null; city: string | null; image_id: string | null }>(
    buyer,
    `select f.listing_id, l.title as live_title, l.price_paise, l.city,
            (select i.id from public.listing_images i where i.listing_id = l.id order by i.position limit 1) as image_id
     from public.my_favourites() f
     left join public.listings l on l.id = f.listing_id and l.status = 'published' and coalesce(l.expires_at > now(), true)
     order by f.listing_id`
  );
  assert.equal(rows.length, 2);
  const live = rows.find((r) => r.listing_id === liveId)!;
  const paused = rows.find((r) => r.listing_id === pausedId)!;
  assert.equal(live.live_title, 'Live study lamp');
  assert.equal(live.city, 'Pune');
  assert.ok(live.image_id, 'live listing cover image is readable under existing RLS');
  assert.equal(paused.live_title, null, 'paused listing is not exposed as live to a non-owner buyer');

  // Stranger cannot see buyer's favourites
  const strangerFavs = await as(stranger, 'select * from public.my_favourites()');
  assert.equal(strangerFavs.length, 0);
});

test('enquiries safe participant lookup uses public_profiles and never leaks private_contacts or third-party enquiries', async () => {
  await as(buyer, 'select public.create_enquiry($1, $2, $3, $4)', [liveId, 'Is this lamp still available in Kothrud?', 'email', 'buyer-reply@example.test']);

  // Seller sees received enquiry + safe public_profiles fields of buyer, never private_contacts
  const sellerRows = await as<{ id: string; buyer_id: string; display_name: string | null; phone: string | null }>(
    seller,
    `select e.id, e.buyer_id, p.display_name, c.phone
     from public.enquiries e
     left join public.public_profiles p on p.id = e.buyer_id
     left join public.private_contacts c on c.user_id = e.buyer_id
     where e.seller_id = $1`,
    [seller]
  );
  assert.equal(sellerRows.length, 1);
  assert.equal(sellerRows[0]!.display_name, 'Buyer Two');
  assert.equal(sellerRows[0]!.phone, null, 'private_contacts of counterparty is strictly hidden by RLS');

  // Stranger sees zero enquiries
  const strangerRows = await as(stranger, 'select id from public.enquiries where seller_id = $1 or buyer_id = $1', [stranger]);
  assert.equal(strangerRows.length, 0);
});

test('analytics daily views and enquiries stay strictly owner-scoped and hidden from non-premium sellers', async () => {
  await as('service', 'insert into public.listing_view_daily(listing_id, day, views) values ($1, current_date, 5)', [liveId]);

  // Free seller cannot read listing_view_daily (RLS views_owner blocks non-premium)
  const freeViews = await as<{ views: number }>(seller, 'select views from public.listing_view_daily where listing_id = $1', [liveId]);
  assert.equal(freeViews.length, 0, 'Free seller cannot read listing_view_daily rows');

  // Stranger cannot read seller's draft or listing_view_daily
  const strangerDraft = await as(stranger, 'select id from public.listings where id = $1', [sellerDraftId]);
  assert.equal(strangerDraft.length, 0);

  // Grant active premium to seller -> seller now reads own daily views, stranger still reads 0
  await as('service', "insert into public.subscriptions(user_id, provider, mode, status, current_period_end, provider_subscription_id, idempotency_key, last_event_at) values ($1, 'razorpay', 'test', 'active', now() + interval '30 days', 'sub_rls_test', gen_random_uuid(), now())", [seller]);
  const premViews = await as<{ views: number }>(seller, 'select views from public.listing_view_daily where listing_id = $1', [liveId]);
  assert.equal(premViews.length, 1);
  assert.equal(premViews[0]!.views, 5);

  const strangerViews = await as(stranger, 'select views from public.listing_view_daily where listing_id = $1', [liveId]);
  assert.equal(strangerViews.length, 0, 'another user cannot read seller analytics views');
});

test('my_subscription returns current_period_end and owner-only subscription state', async () => {
  const [sub] = await as<{ status: string; current_period_end: Date | null; cancel_at_period_end: boolean }>(seller, 'select status, current_period_end, cancel_at_period_end from public.my_subscription()');
  assert.equal(sub?.status, 'active');
  assert.ok(sub?.current_period_end);
  assert.equal(sub?.cancel_at_period_end, false);

  const strangerSubs = await as(stranger, 'select id from public.my_subscription()');
  assert.equal(strangerSubs.length, 0);
});
