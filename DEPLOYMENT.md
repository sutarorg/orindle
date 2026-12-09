# Orindle deployment guide

Current as of **2026-12-09**. Written for the code on this branch. Commands assume a
POSIX shell and Node 22.

Values in `ALLCAPS` are placeholders. Never commit real credentials.

---

## 1. GitHub repository and branch workflow

1. Repository: `sutarorg/orindle`, default branch `main`.
2. Never push to `main` directly. Work on a branch and open a pull request:
   ```bash
   git switch -c fix/your-change
   git push -u origin fix/your-change
   gh pr create --fill
   ```
3. Required before merging: `npm run lint`, `npx tsc --noEmit`, `npm test`,
   `npm run build` all green, and a reviewed diff. Do not auto-merge.
4. The owner must revoke any personal access token that has been shared in plain text;
   use the GitHub App/OAuth connection instead.

## 2. Vercel project creation and Git connection

1. Vercel → **Add New… → Project** → import `sutarorg/orindle`.
2. Framework preset: **Next.js**. Build command `npm run build`, output handled by
   Next.js. Node version: 22.x.
3. Production branch: `main`. Preview deployments are created per pull request.
4. Do not set `ORINDLE_ENABLE_TEST_FIXTURES` or `ORINDLE_FIXTURE_BUILD` in Vercel.

## 3. Domain `orindle.com` and DNS

1. Vercel → Project → **Settings → Domains** → add `orindle.com` and `www.orindle.com`.
2. At the registrar, set the records Vercel shows — typically:
   - apex `A` → `76.76.21.21`
   - `www` `CNAME` → `cname.vercel-dns.com`
3. Wait for "Valid Configuration", then choose `orindle.com` as the primary domain and
   redirect `www` to it.
4. Set `ORINDLE_SITE_ORIGIN=https://orindle.com` (exactly, no trailing slash). The
   editorial import route rejects requests whose `Origin` header does not match this
   value.

## 4. Supabase project creation

1. <https://supabase.com/dashboard> → **New project**. Choose the region closest to most
   readers. Save the database password in your password manager.
2. From **Project Settings → API**, copy:
   - Project URL → `NEXT_PUBLIC_SUPABASE_URL`
   - Publishable / anon key → `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
   - Service role key → `SUPABASE_SERVICE_ROLE_KEY` (**server only**)

## 5. Applying migrations — exact order

Migrations are plain SQL in `supabase/migrations/`. Apply in filename order:

| # | File | Contents |
| --- | --- | --- |
| 1 | `202612080001_core.sql` | roles, admin helper, profiles, advertisers, categories, articles, advertising settings, memberships, capacity reservations |
| 2 | `202612080002_editorial_memory.sql` | editorial batches, memory, sources, media, atomic 10-article import |
| 3 | `202612080003_ad_foundation.sql` | creatives, creative versions, impression ledger |
| 4 | `202612090001_ad_delivery.sql` | eligible inventory, atomic serve, idempotent events, advertiser aggregate |
| 5 | `202612090002_prompt_templates.sql` | versioned Master Prompt + admin activity log |
| 6 | `202612090003_contact_submissions.sql` | contact inbox with admin-only RLS |

Option A — SQL editor: open each file, run it top to bottom, in the order above.

Option B — CLI:

```bash
supabase link --project-ref YOUR_PROJECT_REF
supabase db push
```

Every statement is additive (`create … if not exists`, `create or replace`). There are no
destructive statements; re-running a file is safe. To recover from a bad migration
locally, restore from a backup (section 20) — there is no down-migration.

## 6. Auth provider and redirect URLs

1. Supabase → **Authentication → Providers → Email**: enable Email. Turn off
   "Confirm email" only if you accept unverified sign-ups (not recommended).
2. **Authentication → URL Configuration**:
   - Site URL: `https://orindle.com`
   - Additional redirect URLs: `https://orindle.com/auth/callback`,
     `https://*.vercel.app/auth/callback` (preview), `http://localhost:3000/auth/callback`.
3. Password minimum length 8, matching the client validation.

**Variable names.** Any of these are accepted (first present wins): `SUPABASE_URL` /
`NEXT_PUBLIC_SUPABASE_URL`; `NEXT_PUBLIC_SUPABASE_ANON_KEY` /
`NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` / `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY` /
`SUPABASE_ANON_KEY`; `SUPABASE_SERVICE_ROLE_KEY` / `SUPABASE_SERVICE_KEY` /
`SUPABASE_SECRET_KEY`. `/admin/settings` reports which name each value came from, so a
misnamed variable is visible instead of silent.
4. Public sign-up can only ever create an *advertiser*. The `admin` role is never
   assignable through sign-up; see section 7.

## 7. Creating the first administrator safely

Run this in the Supabase SQL editor after the user has signed up normally:

```sql
-- Replace with the owner's auth user id (Authentication → Users).
insert into public.user_roles (user_id, role)
values ('YOUR_AUTH_USER_UUID', 'admin')
on conflict do nothing;
```

Verify: sign in at `/admin/login`, then open `/admin`. A user without the row gets the
403 page, not the dashboard — and the sign-in action drops their session cookie again. To promote a second admin, repeat with their id. To revoke:

```sql
delete from public.user_roles where user_id = 'YOUR_AUTH_USER_UUID' and role = 'admin';
```

## 8. Supabase Storage

Create two buckets (**Storage → New bucket**):

| Bucket | Public | Purpose | Path convention |
| --- | --- | --- | --- |
| `ad-creatives` | **No** | Advertiser banner uploads, private until approval | `<advertiser_profile_id>/<uuid>.<ext>` |
| `article-media` | Yes | Published editorial images | `articles/<slug>/<file>` |

RLS policies for storage (SQL editor):

```sql
-- Advertisers: write only inside their own folder; nobody but the server reads raw uploads.
create policy creative_upload_own on storage.objects for insert to authenticated
with check (
  bucket_id = 'ad-creatives'
  and exists (
    select 1 from public.advertiser_profiles p
    where p.user_id = (select auth.uid()) and p.id::text = (storage.foldername(name))[1]
  )
);

create policy creative_read_own on storage.objects for select to authenticated
using (
  bucket_id = 'ad-creatives'
  and (
    exists (
      select 1 from public.advertiser_profiles p
      where p.user_id = (select auth.uid()) and p.id::text = (storage.foldername(name))[1]
    )
    or (select private.is_admin())
  )
);

-- Public editorial media is read-only to everyone; writes go through the service role.
create policy article_media_public_read on storage.objects for select to anon, authenticated
using (bucket_id = 'article-media');
```

Only the server (service role) moves an approved creative into a public path and writes
`ad_creative_versions.public_asset_path`. Until that column is set, the creative cannot
serve (enforced in `public.ad_delivery_candidates`).

## 9. Dodo product for USD $99/month

1. Dodo dashboard → **Products → New product**: name *Orindle Advertising Membership*,
   type **Subscription**, price **$99.00 USD / month**. Copy the product id into
   `DODO_PRODUCT_ID_ADVERTISING_MEMBERSHIP`.
2. Keep `advertising_settings.capacity = 20` for launch (see section 15).
3. **Do not enable live checkout** until sandbox checkout, webhook delivery and capacity
   reservation have been exercised end to end.

## 10. Dodo webhook registration

1. Dodo dashboard → **Developer → Webhooks → Add endpoint**:
   `https://orindle.com/api/webhooks/dodo`.
2. Subscribe to: `subscription.created`, `subscription.updated`,
   `subscription.cancelled`, `subscription.expired`, `payment.succeeded`,
   `payment.failed`, `refund.created`, `dispute.created`.
3. Copy the signing secret into `DODO_PAYMENTS_WEBHOOK_SECRET`.
4. The endpoint must verify the raw request body signature, de-duplicate on event id and
   apply state transitions idempotently. **A checkout success page is never proof of
   payment.**

## 11. Environment variables and where to find each value

| Variable | Source | Scope |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase → Settings → API | public |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase → Settings → API (anon/publishable) | public |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase → Settings → API (service role) | **server only** |
| `ORINDLE_SITE_ORIGIN` | your canonical origin | server |
| `DODO_PAYMENTS_API_KEY` | Dodo → Developer → API keys | **server only** |
| `DODO_PAYMENTS_WEBHOOK_SECRET` | Dodo → Webhooks | **server only** |
| `DODO_PRODUCT_ID_ADVERTISING_MEMBERSHIP` | Dodo → Products | server |
| `DODO_ENVIRONMENT` | `sandbox` or `live` | server |
| `ORINDLE_ENABLE_TEST_FIXTURES` | test only | never in production |
| `ORINDLE_FIXTURE_BUILD` | test only | never in production |

`.env.example` lists the same names with empty values.

## 12. Public vs server-only

- Anything prefixed `NEXT_PUBLIC_` is embedded in the browser bundle. That is fine for
  the anon/publishable key because RLS constrains it — and unacceptable for the service
  role key, Dodo secrets or any token.
- `server-only` is imported by every privileged module (`src/lib/server/*`,
  `src/lib/admin/data.ts`, `src/lib/advertiser/data.ts`, `src/lib/ads/service.ts`,
  `src/lib/editorial/context.ts`), so an accidental client import fails the build.

## 13. Vercel Preview vs Production

- Set the Supabase variables in **all** environments.
- Preview deployments should point at a **separate** Supabase project, or at minimum must
  not include `SUPABASE_SERVICE_ROLE_KEY` for production data. Mixing previews with
  production data invites accidental writes during review.
- Dodo in preview: leave `DODO_*` empty so checkout stays closed.
- `ORINDLE_SITE_ORIGIN` must match the preview origin if you need to test the editorial
  import there (each preview has its own URL).

## 14. Contact form behaviour (no email provider)

- `POST /api/contact` validates (Zod), rate-limits per IP (5 per 10 minutes), rejects
  honeypot hits, and writes `public.contact_submissions`.
- Success is returned only after the row is stored. With no database configured the
  route returns 503 and the UI offers a pre-filled `mailto:` link.
- RLS: only administrators can read or update (triage) submissions. The public API never
  reads them back.
- There is **no Gmail API, no Gmail OAuth, no Resend and no SMTP** in this codebase.
- The public contact page always shows the address `tejassutar.business@gmail.com` as a
  plain `mailto:` link.

## 15. Ad capacity (20 at launch) and how to change it

`public.advertising_settings` holds `capacity` (default 20) and `monthly_price_cents`
(default 9900). Change it deliberately, with an audit note:

```sql
update public.advertising_settings set capacity = 40, updated_at = now() where id = true;
```

Business arithmetic to keep in mind: 20 × $99 = **$1,980** maximum gross MRR. $50,000
MRR at $99 needs **at least 506** active memberships. Capacity is enforced atomically by
`public.reserve_ad_capacity()` (row lock on the settings row + active and pending
reservation counts), so two simultaneous checkouts cannot exceed the cap.

## 16. Local setup

```bash
git clone https://github.com/sutarorg/orindle.git
cd orindle
npm ci
cp .env.example .env.local     # then fill in values
npm run dev                    # http://localhost:3000
```

With no `.env.local`, the public site runs in empty mode (no articles), `/admin` and
`/admin/login` show their setup states, and `/advertiser` shows its closed page. That is
expected — no credentials are ever accepted or stored in that mode.

## 17. Test commands

```bash
npm run lint          # eslint
npx tsc --noEmit      # strict type check
npm test              # vitest unit suite
npm run build         # production build
npm run test:e2e      # Playwright (needs browsers: npx playwright install chromium)
```

Playwright starts two servers: `:3000` (empty mode) and `:3001` (fixture mode, with
`ORINDLE_ENABLE_TEST_FIXTURES=1` and `distDir .next-fixtures`).

## 18. Preview smoke checks

After each preview deploy, check:

1. `/` renders, ten ad slots exist in markup (5 left, 5 right) and the rails appear at
   ≥1280×800.
2. No horizontal scrollbar at 1024×768 or 360×800.
3. `/articles/<known-slug>` returns 200; a bogus slug returns **404**, not a soft 404.
4. `/contact` submits and returns "received"; the row appears in `contact_submissions`.
5. `/admin` redirects anonymous visitors to `/admin/login?next=%2Fadmin`; `/admin/login`
   itself answers 200 and is `noindex`.
6. `/advertiser` behaves the same way.
7. `/api/ads/serve?placement=rail-left&slot=0&page=xxxxxxxx&session=xxxxxxxx` returns
   either a creative with an `impressionId` or `{"creative":null}` — never an error.

## 19. Production launch checklist

- [ ] Migrations 1–6 applied; `select * from public.advertising_settings;` returns one row.
- [ ] Storage buckets and policies created; a test upload lands in the private bucket.
- [ ] First administrator promoted; a second account is rejected from `/admin`.
- [ ] Supabase Auth redirect URLs include production and preview.
- [ ] All environment variables set for Production; no test fixture flags.
- [ ] Dodo product + webhook verified in sandbox; `DODO_ENVIRONMENT=sandbox`.
- [ ] `/contact` writes a row; the admin contact queue shows it.
- [ ] Master Prompt loads, copies and saves a new version in `/admin/ai-studio`.
- [ ] A batch of ten articles imports as drafts; a batch of nine is rejected.
- [ ] `npm run lint`, `npx tsc --noEmit`, `npm test`, `npm run build` green on `main`.
- [ ] Legal pages reviewed by the owner (entity, address, refunds, jurisdiction).
- [ ] Backups enabled (section 20).

## 20. Backups, recovery, incident steps

- **Backups:** Supabase Pro has daily automated backups; enable PITR if the budget
  allows. Take a manual backup before any schema change:
  `pg_dump "$SUPABASE_DB_URL" --no-owner --no-privileges -f orindle-$(date +%F).sql`.
- **Recovery:** restore into a new project, re-point the environment variables, then
  verify RLS is enabled on every table:
  ```sql
  select relname from pg_class c join pg_namespace n on n.oid = c.relnamespace
  where n.nspname = 'public' and c.relkind = 'r' and not c.relrowsecurity;
  ```
  The query must return no rows (views are excluded).
- **Incident: leaked service role key** — rotate it in Supabase immediately, redeploy,
  then audit `admin_activity_log` and provider logs. The key is server-only and never
  reaches the browser, so a leak implies a repo or log leak; find it before rotating.
- **Incident: runaway ad delivery** — set the affected creative to `paused`, or set
  `advertising_settings.capacity` to 0 to stop paid rotation; house creative is
  unaffected.
- **Incident: import wrote duplicates** — the import runs inside one transaction with an
  advisory lock; a partial batch cannot exist. Delete the batch's drafts by `batch_id`
  in `editorial_batches` after review.

## 21. Common failures and troubleshooting

| Symptom | Cause | Fix |
| --- | --- | --- |
| `/admin` shows "not configured" | none of the accepted URL/key names resolved in the running build | open `/admin/settings` or the setup screen: it lists each name and whether it resolved. Add the missing one and redeploy — `NEXT_PUBLIC_*` values are captured at build time, so a variable added after the last build needs a new deployment. Setting the unprefixed names (`SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`) makes the value runtime-readable. |
| Signed in but 403 on `/admin` | no `admin` row in `user_roles` | section 7 |
| Redirect loop on `/advertiser` | cookies blocked or wrong project URL | check the URL, clear cookies |
| `POST /api/admin/editorial/import` → 403 | `Origin` header ≠ `ORINDLE_SITE_ORIGIN` | fix the env value |
| Import → 409 "slug already exists" | duplicate against archive history | rename or drop the package |
| Master Prompt → 503 | service role key missing or migrations unapplied | sections 4–5 |
| Rails missing on a wide screen | viewport shorter than the geometry allows (e.g. 2400×500) | expected: both rails hide together |
| Fifth slot clipped | CSS override reintroduced a fixed rail height | keep `--rail-h` authoritative; run `src/lib/rails.test.ts` |
| Ad never serves | creative not approved, membership inactive, or no public asset path | approve + confirm membership in `/admin/advertising` |
| Contact form falls back to email | database not configured | sections 4–5 |
| Build fails fetching fonts | an old `next/font` import was reintroduced | fonts are bundled from `@fontsource/poppins` |
