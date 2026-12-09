# Orindle repair audit — 2026-12-09

Scope: desktop advertising rails, `/admin`, `/advertiser`, Master Prompt, removal of
Google Analytics 4 / Search Console / Gmail, first-party ad delivery, contact storage.
Baseline: `main@bde84bf`, branch `arena/620026db-orindle`.

Everything below was verified against the repository and a local production build
(`next build` + `next start`), not inferred from earlier documents.

## Baseline checks (before any change)

| Check | Result |
| --- | --- |
| `npm ci` | pass — 418 packages |
| `npm run lint` | pass |
| `npm test` | 70 / 70 pass |
| `npx tsc --noEmit` | **FAIL** — `src/app/layout.tsx(37,50) TS2304: Cannot find name 'LayoutProps'` |
| `npm run build` | **FAIL** — `next/font` tried to fetch Poppins from fonts.googleapis.com, which this sandbox cannot reach (and which must not be a build dependency anyway) |
| `npm run test:e2e` | not runnable — no browser binary can start in this sandbox (see "Environment limitations") |

## Confirmed defects and root causes

### 1. The right-hand rail could not show five slots

- **Symptom the owner reported:** five slots on the left, four visible on the right.
- **Root cause:** three divergent geometry models. `rails.ts` computed a rail width and a
  12px gap, `.orindle-shell` used a flex layout with **no gap**, and `.ad-rail__inner`
  used `repeat(5, auto)` rows sized by content. Because the computed numbers were never
  applied, the rendered rail was taller than the viewport and the fifth row fell below
  the fold — the rails have `overflow: hidden`, so it could not be scrolled into view.
- **Secondary causes:** fixed activation at `minWidth: 1600` (rails disappeared on
  1440×900 and 1536×864 laptops), `verticalPadding: 24` and `slotGaps: 32` that were not
  what the CSS rendered, and `maxRailWidth: 430` which could not fit 5×16:9 in a
  1080px-tall viewport alongside a 900px centre.
- **Fix:** one authoritative model in `src/lib/rails.ts` (`RAIL_CONFIG`,
  `computeRailsGeometry`) that the pre-paint inline script, CSS custom properties and the
  unit tests all consume; an explicit five-column CSS grid
  `var(--rail-w) var(--rail-gap) minmax(0, var(--panel-w)) var(--rail-gap) var(--rail-w)`;
  `grid-template-rows: repeat(5, var(--slot-h))` with an 8px gap and 8px padding;
  `--rail-h` equals exactly the rendered inner height.
- **Verified:** see "Evidence" below.

### 2. Placeholder ad wording shipped in production

- **Root cause:** `AdSlotShell` rendered "Ad slot / Advertisement placeholder / 970×250"
  text for every slot, with no inventory path and dimensions that were not 16:9.
- **Fix:** the slot now renders (a) the approved paid creative from the first-party ad
  service, labelled "Advertisement", or (b) a restrained house creative linking to
  `/advertise`. House creative is never counted as paid delivery. The 16:9 box is
  reserved by CSS before any image decodes.

### 3. `/admin` was publicly accessible with no data and no protection

- **Root cause:** `/admin` was a client component with no auth check at all, plus a
  banner stating "Authentication not connected … publicly accessible".
- **Fix:** `src/app/admin/layout.tsx` is a server component. Without Supabase Auth
  configured it renders a setup screen with **no data and no controls**. With auth
  configured it verifies `auth.getUser()` (server-verified) and the `admin` role from
  `public.user_roles`; signed-out visitors are redirected to `/login?next=…`, and a
  signed-in non-admin gets a truthful 403 page.
- **Also fixed:** every admin figure is now a real query (`src/lib/admin/data.ts`).
  No "not connected" chips, no fabricated zeros: an empty table renders an explicit
  no-records state, and a missing configuration renders a setup state.

### 4. The Master Prompt did not exist as a feature

- **Root cause:** the AI Publishing Studio showed "No active prompt loaded" and a
  permanently disabled "Copy Master Prompt" button.
- **Fix:** `src/lib/editorial/master-prompt.ts` composes the full prompt (editorial
  rules, active version, execution timestamp, published archive, recent batches, draft
  queue, editorial memory, coverage gaps, duplicate-avoidance rules, media limit,
  import schema). `src/lib/editorial/context.ts` loads all of that from Supabase;
  `GET /api/admin/editorial/master-prompt` (admin-only, `no-store`) returns the composed
  prompt; `POST` saves an edited body as a new active version through
  `public.save_prompt_version`. `MasterPromptPanel` copies a **freshly composed** prompt
  so the timestamp can never be stale.
- **Fail-closed decision:** if Supabase is not configured the route returns 503 and the
  panel says the archive cannot be included. An "archive-aware" prompt built from
  invented context would be worse than no prompt.

### 5. Google Analytics 4, Search Console and Gmail were still referenced

- **Found in:** admin navigation sections, admin settings/metrics, privacy and cookie
  policies, service contracts, contact form copy, README, route map, data contracts,
  QA matrix, research log, frontend specs.
- **Fix:** removed from UI, copy, contracts and documentation; the Android-facing
  "Gmail API" plan is replaced by Supabase storage of contact messages plus a plain
  `mailto:` link. No GTM, Resend or SMTP was added. Remaining occurrences in the repo:
  none, except the public contact address itself and the sentence documenting that no
  such integration exists.

### 6. Contact form had no persistence path

- **Root cause:** `submitContact` returned `not_connected` unconditionally; the Gmail
  plan had no implementation.
- **Fix:** `POST /api/contact` validates with Zod, applies a per-IP fixed-window rate
  limit, checks a honeypot, writes `public.contact_submissions` and only then returns
  `{status:"stored"}`. Admins read submissions from the database (RLS: admin-only).
  The public page keeps a real pre-filled `mailto:` fallback when the database is not
  configured.

### 7. Advertiser workspace was a public placeholder

- **Root cause:** no auth, local-only forms, disabled checkout buttons and "not
  connected" notices on every screen.
- **Fix:** `src/app/advertiser/layout.tsx` requires a verified session (redirect to
  `/login` when configured, truthful closed page when not). Sections read the
  advertiser's own records (`src/lib/advertiser/data.ts`, filtered by `user_id`), and
  two server actions persist real data: `saveAdvertiserProfile` (upsert scoped to the
  session user, grants the `advertiser` role) and `submitCreative` (server-side byte
  sniffing, 16:9 decode, 500 KB cap, private storage upload, moderation record).
- **Not claimed:** card checkout and the customer portal. Dodo credentials are absent,
  so no checkout control is offered at all rather than a disabled one.

### 8. Ad delivery, ledger and fairness did not exist

- **Fix:** `public.ad_delivery_candidates`, `public.record_ad_serve`,
  `public.record_ad_event` (migration `202612090001_ad_delivery.sql`); services in
  `src/lib/ads/service.ts`; routes `/api/ads/serve`, `/api/ads/event`, `/api/ads/click`;
  deficit rotation with randomised tie-break in `src/lib/ads/rotation.ts`, unit tested
  including a 300-page simulation that stays within ±3 impressions of an even split
  across 20 advertisers. Clicks resolve to the **stored approved** destination, never a
  browser-supplied URL.

### 9. `LayoutProps` type error and network build dependency

- **Fix:** `src/app/layout.tsx` uses explicit `{ children: React.ReactNode }` props and
  bundles Poppins from `@fontsource/poppins` (local woff2, no network at build time).

## Files changed

Rails and shell: `src/lib/rails.ts`, `src/lib/rails.test.ts`, `src/app/globals.css`,
`src/components/layout/PublicShell.tsx`, `src/components/ads/DesktopAdRails.tsx`,
`src/components/ads/AdSlotShell.tsx`, `src/components/ads/AdImpressionTracker.tsx`,
`src/components/ads/InlineAdSlot.tsx`, `src/components/article/ArticleView.tsx`.

Ads backend: `src/lib/ads/rotation.ts`, `src/lib/ads/rotation.test.ts`,
`src/lib/ads/service.ts`, `src/app/api/ads/{serve,event,click}/route.ts`,
`supabase/migrations/202612090001_ad_delivery.sql`, `src/lib/rate-limit.ts`.

Admin: `src/app/admin/layout.tsx`, `src/app/admin/page.tsx`,
`src/app/admin/{articles,ai-studio,advertising,analytics,seo,earnings,settings}/page.tsx`,
`src/components/admin/ui.tsx`, `src/components/admin/MasterPromptPanel.tsx`,
`src/components/admin/ImportPanel.tsx`, `src/components/admin/sections/*`,
`src/lib/admin/data.ts`, `src/lib/server/auth.ts`. Removed:
`src/components/admin/AdminPage.tsx`, `src/app/admin/[section]`.

Master Prompt: `src/lib/editorial/master-prompt.ts`, `master-prompt.test.ts`,
`src/lib/editorial/context.ts`, `src/app/api/admin/editorial/master-prompt/route.ts`,
`supabase/migrations/202612090002_prompt_templates.sql`.

Advertiser: `src/app/advertiser/layout.tsx`, `src/app/advertiser/{page,profile,creatives,reports,billing,account}/page.tsx`,
`src/components/advertiser/sections/*`, `src/components/advertiser/{ProfileForm,CreativeForm}.tsx`,
`src/components/advertiser/navigation.ts`, `src/lib/advertiser/{data,actions,upload}.ts`,
`src/lib/advertiser/upload.test.ts`, `src/app/(public)/auth/signout/route.ts`. Removed:
`src/components/advertiser/{AdvertiserPage,AdvertiserUI}.tsx`, `src/app/advertiser/[section]`.

Contact: `src/app/api/contact/route.ts`, `src/lib/services-client.ts`,
`supabase/migrations/202612090003_contact_submissions.sql`,
`src/components/forms/ContactForm.tsx`, `src/lib/services.ts`.

Auth/session: `src/proxy.ts` (Supabase session refresh + slug 404, combined).

Google removal and copy: `src/app/(public)/privacy/page.tsx`,
`src/app/(public)/cookies/page.tsx`, README, `docs/orindle/*`.

Tests: `tests/e2e/ad-rails.spec.ts` (new), `tests/e2e/admin.spec.ts`,
`tests/e2e/advertiser.spec.ts` (rewritten).

## Evidence

Builder/build checks on this branch:

- `npx tsc --noEmit` — pass (0 errors).
- `npm run lint` — pass (0 errors, 0 warnings).
- `npm test` — **92 → 99 tests, all passing** (13 files).
- `npm run build` — pass; `/admin/*` and `/advertiser/*` render as static shells
  guarded at request time, `/api/ads/*` and `/api/admin/editorial/master-prompt` are
  dynamic.
- Local production server (`next start`, port 3102):
  - `GET /` → 200 with 10 `data-ad-slot` nodes (5 left, 5 right) and one
    `data-ad-rail` per side.
  - `GET /admin` → 200, renders "Admin workspace is not configured" (no data, no controls).
  - `GET /advertiser` → 200, renders "Advertiser accounts are not open yet".
  - `GET /api/ads/serve?placement=rail-left&…` → `{"creative":null}` (house creative).
  - `POST /api/contact` (valid body, no database) → 503 `{"status":"not_configured"}`.
  - `GET /articles/does-not-exist` → 404.

## Environment limitations (stated, not worked around by faking results)

- **No browser can run in this sandbox.** `@sparticuz/chromium` extracts a binary that
  needs `libnspr4`, `libnss3` and `libnssutil3`; those libraries are absent, no npm or
  PyPI package provides them, and every CDN/apt mirror that could supply them
  (`cdn.playwright.dev`, `storage.googleapis.com`, `deb.debian.org`,
  `raw.githubusercontent.com`, `fonts.gstatic.com`) is blocked from this sandbox.
  Therefore: the Playwright suites (including the new rail-geometry spec) are
  **written but not executed**, and no screenshot audit was performed. No screenshot
  or Core Web Vitals figure in this document is presented as measured.
- **Supabase is not reachable** (connected app turned off, no credentials supplied), so
  live RLS, hosted Auth, Storage and Dodo sandbox checks remain blocked. All provider
  paths fail closed and say so.
- Windows-width verification of the rails is therefore done at the geometry/CSS level
  (`rails.test.ts` reproduces the rendered column and row model) and at the DOM level
  (10 slots per page in the built HTML), not through a browser.

## Follow-up: administrator sign-in page (9 December 2026)

**Defect.** The admin guard redirected signed-out visitors to the *public advertiser*
`/login`, which had no working submit path (`submitAuth` returned `not_connected`). The
owner therefore had no way to reach `/admin` on a configured deployment, and the admin
shell still carried a stale "Authentication not connected." banner.

**Fix.**

| Item | Change |
| --- | --- |
| Route isolation | Admin pages moved into the `(workspace)` route group (`git mv`), leaving `/admin/login` outside the guard and reachable |
| Sign-in page | `src/app/admin/login/page.tsx` — session-aware (an existing admin is redirected to `next`), `noindex`, truthful setup screen when Supabase is absent |
| Form | `src/components/admin/AdminLoginForm.tsx` — labelled inputs, per-field errors bound with `aria-describedby`, `role="alert"` notice, focus moved to the first invalid field, show/hide password, submit disabled in flight |
| Server action | `src/lib/server/auth-actions.ts` — `signIn` / `signOut`, Supabase `signInWithPassword`, per-IP 10/5 min + per-email 5/5 min limits, admin role check, non-admin signed out again |
| Open redirect | `src/lib/server/redirects.ts` (`safeAdminRedirect`, `safeAdvertiserRedirect`) — rejects `//host`, `/\host`, `://`, control characters, whitespace and non-`/admin` paths; 7 unit tests |
| Shell | `AdminShell` — stale banner removed, administrator email shown, real sign-out form added |
| Advertiser parity | `/login`, `/signup`, `/forgot-password` now call the same server actions instead of reporting "not connected" |

**Verified.** `npx tsc --noEmit` 0 errors · `npm run lint` clean · `npm test` 106 passed
(15 files) · `npm run build` PASS · `next start` smoke: `/admin/login` 200 with the
unconfigured notice and `noindex`, `/admin` setup screen, `/admin/articles` no data leak,
`/login` 200, `?next=https://evil.example` produces no external link or redirect.

**Not verified.** Playwright specs (including the new `tests/e2e/admin-login.spec.ts`)
could not execute in this environment — Chromium is missing `libnspr4`/`libnss3`. A real
password sign-in against hosted Supabase was also not exercised: no credentials were
supplied, and the `supabase` connection is off.

## Follow-up: "environment variables are not connected" on /admin (9 December 2026)

**Reported.** `/admin` kept showing the "Admin workspace is not configured" screen on a
deployment where every Supabase variable was set in the hosting dashboard.

**Root causes (three, all confirmed).**

1. **The setup branch was prerendered.** `src/app/admin/(workspace)/layout.tsx` returned
   the setup screen without touching a dynamic API, so `/admin` was emitted as `○` (static)
   at build time. Whatever the environment looked like during that build was frozen into the
   HTML — adding variables afterwards could never change the response. Reproduced locally:
   `next start` with `NEXT_PUBLIC_SUPABASE_URL` + keys set still served the screen.
2. **Only one key name was accepted.** The code required
   `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, while the Vercel ↔ Supabase integration injects
   `NEXT_PUBLIC_SUPABASE_ANON_KEY`. A correctly configured deployment therefore reported
   "not configured".
3. **`NEXT_PUBLIC_*` was read through a literal expression**, which Next.js replaces with the
   build-time value. A variable added after the build stays `undefined` at runtime even when
   the host exposes it.

**Fixes.**

| Area | Change |
| --- | --- |
| Render mode | `await connection()` in the admin and advertiser layouts and on `/admin/login`; every workspace route now builds as `◐` (request-time) instead of `○` |
| Variable names | `src/lib/server/env.ts` resolves URL, anon key and service key across all documented aliases, preferring the runtime-only names |
| Inlining | the resolver reads `process.env[name]` dynamically, so values added on the host after the build are picked up at runtime (no rebuild needed for the unprefixed names) |
| Diagnostics | `/admin/settings` and both setup screens list every candidate name and whether it resolved — names only, values are never rendered or logged |
| Proxy gate | signed-out workspace requests now get a real `307` to `/admin/login?next=…` before rendering, instead of a 200 shell containing a client-side redirect |
| Master Prompt | `GET /api/admin/editorial/master-prompt` always returns the prompt: when the archive is unreachable it composes from the bundled ruleset and sets `degraded`, and the panel shows that notice instead of "unavailable". The panel is also on `/admin` itself |

**Verified.** `tsc` 0 errors · lint clean · 119 unit tests / 17 files (8 new env tests, 5 new
route tests) · build PASS with all workspace routes `◐` · `next start` with Vercel-style
names: `/admin` → `307 /admin/login?next=%2Fadmin`, `/admin/articles` →
`307 …next=%2Fadmin%2Farticles`, `/admin/login` 200, `/advertiser` → `307 /login?next=%2Fadvertiser`;
unconfigured build still shows the setup screens and the missing-name list.

**Not verified.** A full sign-in against a live Supabase project (the `supabase` connection is
off and no credentials were supplied), and the Playwright suite (Chromium cannot start here).
