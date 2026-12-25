import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import type { Browser, Page } from 'playwright-core';
import AxeBuilder from '@axe-core/playwright';
import pg from 'pg';
import sharp from 'sharp';
import { launchBrowser } from '../support/browser.mjs';
import { startStack } from '../support/stack.mjs';

type Stack = Awaited<ReturnType<typeof startStack>>;
let stack: Stack, browser: Browser, db: pg.Pool;
let seller: Page, buyer: Page;
const PASSWORD = 'Synthetic-pass-2026!';
let photoBuf: Buffer;

async function newPage() {
  const ctx = await browser.newContext({ baseURL: stack.base });
  const p = await ctx.newPage();
  p.setDefaultTimeout(15_000);
  return p;
}

async function register(page: Page, name: string, email: string) {
  await page.goto('/register');
  await page.getByLabel('Your name').fill(name);
  await page.getByLabel('Email address').fill(email);
  await page.getByLabel('Password', { exact: true }).fill(PASSWORD);
  await page.getByLabel('Confirm password', { exact: true }).fill(PASSWORD);
  await page.getByRole('checkbox').check();
  await page.getByRole('button', { name: 'Create account' }).click();
  await page.waitForURL('**/email/verification-sent');
  const mail = (await (await fetch(`${stack.fake.url}/test/mail`)).json()) as { to: string; kind: string; url: string }[];
  await page.goto(mail.findLast((m) => m.to === email && m.kind === 'signup')!.url);
}

async function assertNoAxeViolations(page: Page, label: string) {
  const result = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
  assert.deepEqual(
    result.violations.map((v) => `${label}: ${v.id} (${v.nodes.length}) ${v.nodes[0]?.target.join(' ')}`),
    [],
    `WCAG 2.2 AA violations on ${label}`
  );
}

before(async () => {
  photoBuf = await sharp({ create: { width: 800, height: 600, channels: 3, background: '#0B523C' } }).jpeg().toBuffer();
  stack = await startStack({ appPort: 3120 });
  db = new pg.Pool({ connectionString: stack.databaseUrl });
  browser = await launchBrowser();
  seller = await newPage();
  buyer = await newPage();
  await register(seller, 'Aarav Kulkarni', 'redesign-seller@example.test');
  await register(buyer, 'Meera Deshmukh', 'redesign-buyer@example.test');
  await db.query("insert into public.platform_settings(key, value) values ('listing_duration_days', '30'::jsonb) on conflict (key) do update set value = '30'::jsonb");
}, { timeout: 180_000 });

after(async () => {
  await browser?.close();
  await db?.end();
  await stack?.stop();
});

test('redesigned my-listings exposes exactly 3 tabs, keeps non-active statuses visible in All, and guards delete with confirmation', async () => {
  const catSlug = (await db.query("select slug from public.categories where active order by sort_order limit 1")).rows[0].slug as string;

  // Create 1 published listing + 1 rejected listing with visible reviewer note
  await seller.goto('/post-ad');
  await seller.locator('[name=category]').selectOption(catSlug);
  await seller.getByLabel('Title').fill('Teak study desk');
  await seller.getByLabel('Description').fill('Clean solid teak desk in Kothrud, Pune.');
  await seller.getByLabel('Price (₹)').fill('4500');
  await seller.getByLabel('Condition').selectOption('used');
  await seller.getByLabel('State or union territory').selectOption('Maharashtra');
  await seller.getByLabel('City or town').fill('Pune');
  await seller.getByRole('button', { name: 'Save draft and add photos' }).click();
  await seller.waitForURL('**/my-listings/*/edit*');
  const liveId = new URL(seller.url()).pathname.split('/')[2]!;
  await seller.getByLabel(/Add photos/).setInputFiles({ name: 'desk.jpg', mimeType: 'image/jpeg', buffer: photoBuf });
  await seller.getByText('Photos (1 of 5)').waitFor();
  await seller.getByRole('button', { name: 'Submit for review' }).click();
  await seller.getByText(/Submitted for review/).waitFor();
  await db.query("update public.listings set status = 'published', published_at = now(), expires_at = now() + interval '30 days' where id = $1", [liveId]);

  await seller.goto('/post-ad');
  await seller.locator('[name=category]').selectOption(catSlug);
  await seller.getByLabel('Title').fill('City bicycle');
  await seller.getByLabel('Description').fill('Hybrid bicycle with new brake pads.');
  await seller.getByLabel('Price (₹)').fill('5200');
  await seller.getByLabel('Condition').selectOption('used');
  await seller.getByLabel('State or union territory').selectOption('Maharashtra');
  await seller.getByLabel('City or town').fill('Pune');
  await seller.getByRole('button', { name: 'Save draft and add photos' }).click();
  await seller.waitForURL('**/my-listings/*/edit*');
  const rejId = new URL(seller.url()).pathname.split('/')[2]!;
  await db.query("update public.listings set status = 'rejected', status_reason = 'Add a clear photo of the bicycle frame.' where id = $1", [rejId]);

  await seller.goto('/my-listings');
  const tabs = seller.locator('nav[aria-label="Filter listings by status"] a');
  assert.equal(await tabs.count(), 3, 'exactly 3 visible filter tabs');
  assert.deepEqual(await tabs.allInnerTexts().then((t) => t.map((s) => s.replace(/\s+/g, ' ').trim().replace(/ \d+$/, ''))), ['All', 'Active', 'Under review']);
  assert.match(await seller.locator('main').innerText(), /Reviewer note:.*Add a clear photo of the bicycle frame/);
  assert.ok(await seller.getByText('City bicycle').isVisible());
  assert.ok(await seller.getByText('Teak study desk').isVisible());

  // Legacy ?group=inactive falls back safely to All without hiding listings
  const legacy = await seller.goto('/my-listings?group=inactive');
  assert.ok(legacy?.ok());
  assert.ok(await seller.getByText('City bicycle').isVisible());

  // Contextual action menu + accessible confirmation dialog (Escape cancels safely)
  await seller.getByRole('button', { name: 'More actions for City bicycle' }).click();
  await seller.getByRole('menuitem', { name: 'Delete' }).click();
  await seller.getByRole('dialog').waitFor();
  await assertNoAxeViolations(seller, '/my-listings confirm dialog @1440');
  await seller.keyboard.press('Escape');
  assert.equal(await seller.getByRole('dialog').count(), 0, 'Escape dismisses confirmation dialog');

  await seller.setViewportSize({ width: 1440, height: 900 });
  await seller.goto('/my-listings');
  await assertNoAxeViolations(seller, '/my-listings @1440');
  await seller.setViewportSize({ width: 360, height: 800 });
  await assertNoAxeViolations(seller, '/my-listings @360');
});

test('redesigned enquiries supports desktop two-pane inbox, mobile list->detail+Back, deep links, real contact action and status updates', async () => {
  const live = (await db.query("select id, slug from public.listings where title = 'Teak study desk' limit 1")).rows[0] as { id: string; slug: string };

  // Buyer saves to favourites and sends enquiry
  await buyer.goto(`/listing/${live.slug}`);
  await buyer.getByRole('button', { name: 'Save to favourites' }).click();
  await buyer.getByRole('button', { name: 'Remove from favourites' }).waitFor();
  await buyer.getByLabel('Message').fill('Hello Aarav, is the teak study desk still available?');
  await buyer.getByRole('button', { name: 'Send enquiry' }).click();
  await buyer.getByText(/Your enquiry was saved/).waitFor();

  // Desktop two-pane inbox
  await seller.setViewportSize({ width: 1440, height: 900 });
  await seller.goto('/enquiries');
  await seller.locator('.enquiries-list-scroll .enquiry-row').first().click();
  await seller.getByRole('link', { name: 'Reply by email' }).waitFor();
  assert.equal(await seller.locator('textarea[name=message]').count(), 0, 'no fake chat composer exists');
  const deepUrl = seller.url();
  assert.match(deepUrl, /\/enquiries\?id=[0-9a-f-]{36}/i);
  await assertNoAxeViolations(seller, '/enquiries selected @1440');

  // Mark as read updates status & unlocks Mark as replied
  await seller.getByRole('button', { name: 'Mark as read' }).click();
  await seller.getByText('Marked read.').waitFor();
  await seller.getByRole('button', { name: 'Mark as replied' }).waitFor();

  // Mobile dedicated detail view + Back button
  await seller.setViewportSize({ width: 360, height: 800 });
  await seller.goto(deepUrl);
  await seller.getByRole('button', { name: 'Back to enquiries' }).waitFor();
  await assertNoAxeViolations(seller, '/enquiries mobile detail @360');
  await seller.getByRole('button', { name: 'Back to enquiries' }).click();
  assert.ok(await seller.locator('.enquiries-list-pane').isVisible(), 'Back returns to mobile list');
});

test('redesigned favourites, profile, subscription, analytics and settings work end-to-end with WCAG 2.2 AA and hidden scrollbars without overflow', async () => {
  // 1. Favourites available + unavailable distinction + remove
  await buyer.setViewportSize({ width: 1440, height: 900 });
  await buyer.goto('/favourites');
  assert.ok(await buyer.getByText('Teak study desk').isVisible());
  await assertNoAxeViolations(buyer, '/favourites @1440');

  // Pause the listing -> buyer sees calm Unavailable non-linked state and can remove safely
  await db.query("update public.listings set status = 'paused' where title = 'Teak study desk'");
  await buyer.goto('/favourites');
  assert.ok(await buyer.getByText('Unavailable listing').isVisible());
  assert.equal(await buyer.getByRole('link', { name: 'Unavailable listing' }).count(), 0, 'unavailable listing does not link to broken page');
  await buyer.getByRole('button', { name: 'Remove unavailable listing from favourites' }).click();
  await buyer.getByText('Removed from favourites.').waitFor();
  assert.ok(await buyer.getByText('Nothing saved yet').isVisible());

  // 2. Profile update & privacy distinction
  await seller.setViewportSize({ width: 1440, height: 900 });
  await seller.goto('/profile');
  await seller.getByLabel('Display name').fill('Aarav Kulkarni');
  await seller.getByLabel('City', { exact: true }).fill('Pune');
  await seller.getByLabel('State or union territory').selectOption('Maharashtra');
  await seller.getByRole('button', { name: 'Save profile' }).click();
  await seller.getByText('Profile saved.').waitFor();
  await assertNoAxeViolations(seller, '/profile @1440');

  // 3. Subscription Free gate closed & Premium active states
  await seller.goto('/subscription');
  assert.ok(await seller.getByText('Premium checkout is not open.').isVisible());
  assert.equal(await seller.getByRole('button', { name: /Subscribe to Premium/ }).isDisabled(), true);
  await assertNoAxeViolations(seller, '/subscription free @1440');

  // 4. Analytics: Free user sees gate (never Premium data); Premium user sees real 30-day chart + table
  await seller.goto('/analytics');
  assert.ok(await seller.getByText('Listing analytics are included with Premium').isVisible());
  await assertNoAxeViolations(seller, '/analytics free @1440');

  const sellerId = (await db.query("select id from auth.users where email = 'redesign-seller@example.test'")).rows[0].id as string;
  const liveId = (await db.query("select id from public.listings where title = 'Teak study desk'")).rows[0].id as string;
  await db.query('insert into public.listing_view_daily(listing_id, day, views) values ($1, current_date - 1, 6), ($1, current_date, 4) on conflict (listing_id, day) do update set views = excluded.views', [liveId]);
  await db.query("insert into public.subscriptions(user_id, provider, mode, status, current_period_end, provider_subscription_id, idempotency_key, last_event_at) values ($1, 'razorpay', 'test', 'active', now() + interval '30 days', 'sub_e2e_1', gen_random_uuid(), now())", [sellerId]);

  await seller.goto('/analytics');
  assert.ok(await seller.getByText('Views (last 30 days)').isVisible());
  await seller.getByText('Daily data table — accessible text equivalent (last 30 days)').click();
  assert.ok(await seller.getByRole('region', { name: /Daily views and enquiries data table/ }).isVisible());
  await assertNoAxeViolations(seller, '/analytics premium @1440');

  await seller.goto('/subscription');
  assert.ok(await seller.getByText('Premium active').first().isVisible());
  await assertNoAxeViolations(seller, '/subscription premium @1440');

  // 5. Settings danger zone requires DEACTIVATE + confirmation dialog (Escape cancels without deactivating)
  await seller.goto('/settings');
  assert.ok(await seller.getByText('redesign-seller@example.test').isVisible());
  await seller.getByLabel('Type DEACTIVATE to confirm').fill('DEACTIVATE');
  await seller.getByRole('button', { name: 'Deactivate my account' }).click();
  await seller.getByRole('dialog').waitFor();
  await seller.keyboard.press('Escape');
  assert.equal(await seller.getByRole('dialog').count(), 0, 'Escape cancels deactivation dialog');
  assert.match(seller.url(), /\/settings$/);
  await assertNoAxeViolations(seller, '/settings @1440');

  // 6. Site-wide overflow, hidden scrollbar, native scrolling & WCAG 2.2 AA across viewports including 320 and 200% zoom
  const viewports: [number, number][] = [[320, 640], [375, 812], [390, 844], [768, 1024], [1440, 900], [667, 375], [720, 450]];
  const routes = ['/my-listings', '/enquiries', '/favourites', '/profile', '/subscription', '/analytics', '/settings', '/billing', '/', '/pricing'];
  for (const route of routes) {
    for (const [width, height] of viewports) {
      await seller.setViewportSize({ width, height });
      const res = await seller.goto(route, { waitUntil: 'load' });
      assert.ok(res?.ok(), `${route} returned HTTP ${res?.status()} @${width}x${height}`);
      const info = await seller.evaluate(() => {
        const html = document.documentElement;
        const before = window.scrollY;
        window.scrollBy({ top: 200, behavior: 'instant' });
        const after = window.scrollY;
        window.scrollTo({ top: 0, behavior: 'instant' });
        return {
          scrollWidth: html.scrollWidth,
          clientWidth: html.clientWidth,
          htmlOverflowX: getComputedStyle(html).overflowX,
          bodyOverflowX: getComputedStyle(document.body).overflowX,
          scrollbarWidth: getComputedStyle(html).scrollbarWidth,
          scrolled: after > before || html.scrollHeight <= window.innerHeight,
        };
      });
      assert.ok(info.scrollWidth <= info.clientWidth + 1, `${route} @${width}x${height} horizontal overflow (${info.scrollWidth} > ${info.clientWidth})`);
      assert.notEqual(info.htmlOverflowX, 'hidden', `${route}: html overflow-x must not disable scrolling`);
      assert.notEqual(info.htmlOverflowX, 'clip', `${route}: html overflow-x must not clip content`);
      assert.notEqual(info.bodyOverflowX, 'hidden', `${route}: body overflow-x must not disable scrolling`);
      assert.equal(info.scrollbarWidth, 'none', `${route}: visual scrollbar should be hidden`);
      assert.equal(info.scrolled, true, `${route} @${width}x${height}: native vertical scrolling must work`);
    }
  }
});
