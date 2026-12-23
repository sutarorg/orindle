import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import type { Browser, Page } from 'playwright-core';
import { launchBrowser } from '../support/browser.mjs';
import AxeBuilder from '@axe-core/playwright';
import pg from 'pg';
import sharp from 'sharp';
import { guides } from '../../lib/guides';
import { totp } from '../support/totp.mjs';
import { startStack } from '../support/stack.mjs';

type Stack = Awaited<ReturnType<typeof startStack>>;
let stack: Stack, browser: Browser, db: pg.Pool, seller: Page, buyer: Page, staff: Page, anon: Page;
let listingPath = '';
const PASSWORD = 'Synthetic-pass-2026!';
const shots = 'test-results/screenshots';

const open = async () => { const page = await (await browser.newContext({ baseURL: stack.base })).newPage(); page.setDefaultTimeout(15_000); return page; };
const see = (page: Page, text: string | RegExp) => page.getByText(text).first().waitFor().catch(async (error) => {
  throw new Error(`${error.message}\nURL ${page.url()}\n${(await page.locator('main').innerText()).slice(0, 900)}`);
});
const mailLink = async (to: string, kind: string) => ((await (await fetch(`${stack.fake.url}/test/mail`)).json()) as { to: string; kind: string; url: string }[]).findLast((m) => m.to === to && m.kind === kind)!.url;

async function register(page: Page, name: string, address: string) {
  await page.goto('/register');
  await page.getByLabel('Your name').fill(name);
  await page.getByLabel('Email address').fill(address);
  await page.getByLabel('Password', { exact: true }).fill(PASSWORD);
  await page.getByLabel('Confirm password', { exact: true }).fill(PASSWORD);
  await page.getByRole('checkbox').check();
  await page.getByRole('button', { name: 'Create account' }).click();
  await page.waitForURL('**/email/verification-sent');
  await page.goto(await mailLink(address, 'signup'));
}
async function signIn(page: Page, address: string, password = PASSWORD) {
  await page.getByLabel('Email address', { exact: true }).fill(address).catch(async (error) => {
    throw new Error(`${error.message}\nURL ${page.url()}\n${(await page.locator('body').innerText()).slice(0, 900)}`);
  });
  await page.getByLabel('Password', { exact: true }).fill(password);
  await page.getByRole('button', { name: 'Sign in' }).click();
}

before(async () => {
  mkdirSync(shots, { recursive: true });
  stack = await startStack();
  db = new pg.Pool({ connectionString: stack.databaseUrl });
  db.on('error', (error) => console.error('test pool', error.message));
  browser = await launchBrowser();
  [seller, buyer, staff, anon] = [await open(), await open(), await open(), await open()];
}, { timeout: 180_000 });
after(async () => { if (stack) writeFileSync('test-results/app.log', stack.log()); await browser?.close(); await db?.end(); await stack?.stop(); });

test('private pages send signed-out visitors to sign-in with a safe return path', async () => {
  await anon.goto('/my-listings');
  assert.match(anon.url(), /\/login\?next=%2Fmy-listings$/);
  await anon.goto('/admin');
  assert.match(anon.url(), /\/login\?next=%2Fadmin$/);
  await anon.goto('/login?next=https://evil.example');
  assert.equal(new URL(anon.url()).search, '');
});

test('register, verify by emailed link, sign out and sign in again', async () => {
  await register(seller, 'Synthetic Seller', 'seller@example.test');
  await seller.goto('/settings');
  await see(seller, 'seller@example.test');
  const cookies = await seller.context().cookies();
  assert.ok(cookies.filter((c) => c.name.startsWith('sb-')).every((c) => c.httpOnly), 'session cookies are httpOnly');
  await seller.getByRole('button', { name: /sign out/i }).first().click();
  await seller.waitForURL('**/login');
  await signIn(seller, 'seller@example.test', 'wrong-password-123');
  await see(seller, 'Email or password is incorrect.');
  await signIn(seller, 'seller@example.test');
  await seller.waitForURL(`${stack.base}/`);
});

test('a seller saves a draft, uploads a real photo and submits it for review', async () => {
  await seller.goto('/post-ad');
  await seller.getByLabel('Category').selectOption('furniture');
  await seller.getByLabel('Title').fill('Synthetic oak study table');
  await seller.getByLabel('Description').fill('A synthetic fixture listing created by the automated end to end test.');
  await seller.getByLabel('Price (₹)').fill('2500');
  await seller.getByLabel('Condition').selectOption('used');
  await seller.getByLabel('State or union territory').selectOption('Maharashtra');
  await seller.getByLabel('City or town').fill('Pune');
  await seller.getByRole('button', { name: 'Save draft and add photos' }).click();
  await seller.waitForURL('**/edit?created=1').catch(async (error) => {
    throw new Error(`${error.message}\n${(await seller.locator('main, body').first().innerText()).slice(0, 1200)}`);
  });
  await seller.getByLabel(/Add photos/).setInputFiles({ name: 'fake.jpg', mimeType: 'image/jpeg', buffer: Buffer.from('<script>not an image</script>') });
  await see(seller, /0 photos uploaded\./);
  const photo = await sharp({ create: { width: 900, height: 675, channels: 3, background: '#0B523C' } }).jpeg().withExif({ IFD0: { Copyright: 'synthetic-exif' } }).toBuffer();
  await seller.getByLabel(/Add photos/).setInputFiles({ name: 'table.jpg', mimeType: 'image/jpeg', buffer: photo });
  await see(seller, 'Photos (1 of 5)');
  const stored = [...stack.fake.objects.values()] as Buffer[];
  assert.equal(stored.length, 2);
  for (const object of stored) assert.equal((await sharp(object).metadata()).exif, undefined);
  await seller.getByRole('button', { name: 'Submit for review' }).click();
  await see(seller, 'Submitted for review');
  await anon.goto('/search?q=oak');
  assert.equal(await anon.getByText('Synthetic oak study table').count(), 0, 'pending listings are not public');
});

test('staff need a second factor; approval waits for a configured listing duration', async () => {
  await register(staff, 'Synthetic Staff', 'staff@example.test');
  await staff.goto('/admin');
  await staff.waitForURL('**/unauthorized');
  await db.query("insert into public.staff_members(user_id, role) select id, 'administrator' from auth.users where email = 'staff@example.test'");
  await staff.goto('/admin/listings/pending');
  await staff.waitForURL('**/mfa?next=%2Fadmin%2Flistings%2Fpending');
  await staff.getByRole('button', { name: 'Set up authenticator' }).click();
  const secret = (await staff.getByTestId('mfa-secret').textContent())!;
  await staff.getByLabel('Six-digit code').fill('000000' === totp(secret) ? '111111' : '000000');
  await staff.getByRole('button', { name: 'Verify' }).click();
  await see(staff, /That code was not accepted/);
  await staff.getByLabel('Six-digit code').fill(totp(secret));
  await staff.getByRole('button', { name: 'Verify' }).click();
  await staff.waitForURL('**/admin/listings/pending');
  await staff.getByRole('link', { name: 'Synthetic oak study table' }).click();
  await staff.getByRole('button', { name: 'Approve' }).click();
  await see(staff, /configures the required setting/);
  const listing = staff.url();
  await staff.goto('/admin/settings');
  const duration = staff.locator('form', { has: staff.locator('#listing_duration_days') });
  await duration.getByLabel(/New value/).fill('30');
  await duration.getByLabel(/Reason/).fill('Synthetic test value');
  await duration.getByRole('button', { name: 'Save' }).click();
  await see(staff, 'Current: 30');
  await staff.goto(listing);
  await staff.getByRole('button', { name: 'Approve' }).click();
  await see(staff, 'published');
  await staff.goto('/admin/audit-logs');
  await see(staff, 'listing.approve');
});

test('a buyer finds it, saves it and sends an enquiry the seller receives', async () => {
  await register(buyer, 'Synthetic Buyer', 'buyer@example.test');
  await buyer.goto('/search?q=oak&city=Pune');
  await buyer.getByRole('link', { name: /Synthetic oak study table/ }).first().click();
  await buyer.waitForURL('**/listing/**');
  listingPath = new URL(buyer.url()).pathname;
  await buyer.getByRole('button', { name: 'Save to favourites' }).click();
  await buyer.getByRole('button', { name: 'Remove from favourites' }).waitFor();
  await buyer.getByLabel('Message').fill('Is this synthetic table still available?');
  await buyer.getByRole('button', { name: 'Send enquiry' }).click();
  await see(buyer, /Your enquiry was saved/);
  await buyer.goto('/favourites');
  await see(buyer, 'Synthetic oak study table');
  await seller.goto('/enquiries');
  await see(seller, 'Is this synthetic table still available?');
  await expectMail('seller@example.test', /new enquiry/i);
});

async function expectMail(to: string, subject: RegExp) {
  for (let i = 0; i < 30; i++) {
    const sent = (await (await fetch(`${stack.fake.url}/test/sent`)).json()) as { to: string[]; subject: string }[];
    if (sent.some((m) => m.to[0] === to && subject.test(m.subject))) return;
    await new Promise((r) => setTimeout(r, 200));
  }
  assert.fail(`no email to ${to} matching ${subject}`);
}

test('a promoted listing appears once, labelled; the data export holds only the owner', async () => {
  await staff.goto('/admin/listings');
  await staff.getByRole('link', { name: 'Synthetic oak study table' }).click();
  await staff.getByLabel(/Days/).fill('5');
  const form = staff.locator('form', { has: staff.locator('#featured-days') });
  await form.getByLabel(/Reason/).fill('Synthetic placement');
  await form.getByRole('button', { name: 'Save placement' }).click();
  // Wait for the server action's own success message: networkidle is useless here (the POST
  // starts a tick after the click, so any idle check passes while the save is still in flight —
  // that race is what broke CI). When the message renders, the transaction has committed.
  await see(staff, 'Done and recorded in the audit log.');
  const grant = (await db.query("select g.listing_id from public.featured_grants g join public.listings l on l.id = g.listing_id where l.title = 'Synthetic oak study table' and g.ends_at > now()")).rows[0];
  assert.ok(grant, `the featured grant must be persisted before searching (url=${staff.url()})`);
  await anon.goto('/search?q=oak');
  await see(anon, /Sponsored/);
  assert.equal(await anon.locator('.listing-card-title', { hasText: 'Synthetic oak study table' }).count(), 1);
  assert.equal(await anon.getByText('No listings match yet').count(), 0);
  const response = await seller.request.get('/api/account/export');
  assert.equal(response.status(), 200);
  const data = await response.text();
  assert.ok(data.includes('seller@example.test'));
  assert.ok(!data.includes('buyer@example.test'), 'another party’s address is not exported');
  assert.ok(!data.includes('staff@example.test'));
  assert.equal((await fetch(`${stack.base}/api/account/export`)).status, 401);
});

test('billing fails closed without an approved payment provider', async () => {
  await seller.goto('/subscription');
  await see(seller, 'Premium checkout is not open.');
  const checkout = await seller.evaluate(async () => {
    const response = await fetch('/api/billing/checkout', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ attemptKey: crypto.randomUUID() }) });
    return { status: response.status, body: await response.json() as { status?: string; reason?: string } };
  });
  assert.equal(checkout.status, 403, 'checkout stays shut while the gate is closed');
  assert.equal(checkout.body.status, 'unavailable');
  assert.equal(checkout.body.reason, 'not_configured');
  assert.equal((await fetch(`${stack.base}/api/webhooks/razorpay`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' })).status, 503, 'the webhook refuses before touching anything');
});

test('contact form stores the message and returns a reference; cross-site posts are refused', async () => {
  await anon.goto('/contact?kind=grievance');
  await anon.getByLabel('Name').fill('Synthetic Person');
  await anon.getByLabel('Email').fill('person@example.test');
  await anon.getByLabel('Subject').fill('Synthetic grievance');
  await anon.getByLabel('Message').fill('This is a synthetic grievance used for testing.');
  await anon.getByRole('button', { name: 'Send message' }).click();
  await see(anon, /Your reference is ORD-/);
  await expectMail('person@example.test', /received your message/);
  const cross = await fetch(`${stack.base}/api/contact`, { method: 'POST', headers: { Origin: 'https://evil.example', 'Content-Type': 'application/json' }, body: '{}' });
  assert.equal(cross.status, 403);
  assert.equal((await fetch(`${stack.base}/api/cron/outbox`)).status, 401);
  assert.equal((await fetch(`${stack.base}/api/webhooks/resend`, { method: 'POST', body: '{}' })).status, 503);
});

test('password reset by emailed link changes the password', async () => {
  const page = await open();
  await page.goto('/forgot-password');
  await page.getByLabel('Email address').fill('buyer@example.test');
  await page.getByRole('button', { name: 'Send reset link' }).click();
  await see(page, /If an account exists/);
  await page.goto(await mailLink('buyer@example.test', 'recovery'));
  await page.waitForURL('**/reset-password');
  await page.getByLabel('New password', { exact: true }).fill(`${PASSWORD}-new`);
  await page.getByLabel('Confirm password', { exact: true }).fill(`${PASSWORD}-new`);
  await page.getByRole('button', { name: 'Save new password' }).click();
  await see(page, 'Your password was changed.');
});

test('oversized uploads are cut off while streaming, without trusting Content-Length', async () => {
  const id = (await db.query('select id from public.listings limit 1')).rows[0].id as string;
  const cookie = (await seller.context().cookies()).map((c) => `${c.name}=${c.value}`).join('; ');
  let sent = 0;
  const body = new ReadableStream({ pull(controller) { if (sent++ > 600) return controller.close(); controller.enqueue(new Uint8Array(64 * 1024)); } });
  const response = await fetch(`${stack.base}/api/listings/${id}/images`, { method: 'POST', body, duplex: 'half', headers: { Origin: stack.base, Cookie: cookie, 'Content-Type': 'multipart/form-data; boundary=x' } } as RequestInit);
  assert.equal(response.status, 413);
  assert.equal((await fetch(`${stack.base}/media/${id}`, { method: 'HEAD' })).status, 405);
});

test('the scheduled worker runs with its secret; health and SEO files respond', async () => {
  const run = await fetch(`${stack.base}/api/cron/outbox`, { headers: { Authorization: `Bearer ${'test-only-cron-'.repeat(3)}` } });
  assert.equal(run.status, 200);
  assert.equal(((await run.json()) as { status: string }).status, 'ok');
  assert.equal((await fetch(`${stack.base}/api/health`)).status, 200);
  const sitemap = await (await fetch(`${stack.base}/sitemap.xml`)).text();
  assert.ok(sitemap.includes(listingPath));
  // Outside production the whole site is closed to crawlers.
  assert.match(await (await fetch(`${stack.base}/robots.txt`)).text(), /Disallow: \/\n/);
});

test('a signed-in user changes email only with the current password', async () => {
  await buyer.goto('/settings');
  // The password was reset above, so this session is new.
  await signIn(buyer, 'buyer@example.test', `${PASSWORD}-new`);
  await buyer.waitForURL('**/settings');
  await buyer.goto('/settings');
  await buyer.getByLabel('New email address').fill('buyer-new@example.test');
  await buyer.getByLabel('Current password').fill('not-the-password');
  await buyer.getByRole('button', { name: 'Change email' }).click();
  await see(buyer, 'Your current password is not correct.');
  await buyer.getByLabel('Current password').fill(`${PASSWORD}-new`);
  await buyer.getByRole('button', { name: 'Change email' }).click();
  await see(buyer, /changes only after you confirm/);
  await expectLink('buyer-new@example.test', 'email_change');
});

async function expectLink(to: string, kind: string) {
  const mail = (await (await fetch(`${stack.fake.url}/test/mail`)).json()) as { to: string; kind: string }[];
  assert.ok(mail.some((m) => m.to === to && m.kind === kind));
}

test('accessibility and layout across required viewports', { timeout: 1_200_000 }, async () => {
  const id = (await db.query('select id from public.listings limit 1')).rows[0].id as string;
  const sellerRow = (await db.query('select p.id, p.username from public.profiles p join public.listings l on l.owner_id = p.id limit 1')).rows[0] as { id: string; username: string };
  // Every page.tsx in the repository is visited: a new route cannot be silently left out.
  const routes = readdirSync('app', { recursive: true }).map(String).filter((f) => /(^|\/)page\.tsx$/.test(f)).map((f) => `/${f.replace(/\/?page\.tsx$/, '')}`).sort();
  const fill = (route: string) => route === '/search' ? '/search?q=oak' : route === '/listing/[slug]' ? listingPath : route
    .replace('/categories/[slug]', '/categories/furniture').replace('/guides/[slug]', `/guides/${guides[0]!.slug}`)
    .replace('[city]', 'pune').replace('[category]', 'furniture').replace('[username]', sellerRow.username)
    .replace('/users/[id]', `/users/${sellerRow.id}`).replace('[id]', id);
  const account = ['/analytics', '/billing', '/enquiries', '/favourites', '/mfa', '/my-listings', '/my-listings/[id]/edit', '/post-ad', '/profile', '/settings', '/subscription', '/saved'];
  const pages: [Page, string, string][] = routes.map((r) => [r.startsWith('/admin') ? staff : account.includes(r) ? seller : anon, fill(r), r]);
  assert.ok(pages.length >= 73, `expected every route, found ${pages.length}`);
  const jsErrors: string[] = [];
  for (const page of [anon, seller, staff]) page.on('pageerror', (error) => jsErrors.push(`${page.url()}: ${error.message.slice(0, 200)}`));
  const problems: string[] = [];
  for (const [page, path, label] of pages) {
    for (const [width, height] of [[1440, 900], [1024, 768], [768, 1024], [390, 844], [360, 800], [320, 640]] as const) {
      await page.setViewportSize({ width, height });
      const response = await page.goto(path, { waitUntil: 'networkidle' });
      if (!response?.ok()) problems.push(`${label}: HTTP ${response?.status()}`);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      if (overflow > 1) problems.push(`${label} @${width}: ${overflow}px horizontal overflow`);
      if (width === 1440 || width === 360) {
        const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
        for (const v of axe.violations) problems.push(`${label} @${width}: ${v.id} (${v.nodes.length}) ${v.nodes[0]?.target.join(' ')}`);
        await page.screenshot({ path: `${shots}/${label.replace(/[^a-z0-9]+/gi, '_') || 'home'}-${width}.png`, fullPage: true });
      }
    }
  }
  writeFileSync('test-results/route-coverage.txt', pages.map((p) => `${p[2]} -> ${new URL(p[0].url()).pathname}`).join('\n'));
  assert.deepEqual([...problems, ...jsErrors], []);
});
