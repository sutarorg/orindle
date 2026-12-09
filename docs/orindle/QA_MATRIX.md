# Stage 1 — public frontend QA matrix

Execution: 8 December 2026, sandbox Chromium on a production build. Screenshots were subsequently deleted at the owner’s request; `fixtures-*` images depict isolated synthetic test content, not published news. Production has no seeded articles. `npm run build`, `npm run lint`, `npx tsc --noEmit`, `npm test`, and `npx playwright test` are the reproducible checks. The fixture suite requires a separately built `.next-fixtures`; see Playwright configuration and README. Never deploy the fixture build.

## Viewports and captured evidence

| Viewport | Captured | Automated assertion |
| --- | --- | --- |
| 360×800 | Home | No horizontal overflow |
| 390×844 | Home, news, category, search, about, contact, advertise, editorial policy, privacy, login, 404, menu, contact validation and disconnected states; fixture article/category/search | Mobile menu, forms, search, article and overflow checks |
| 430×932 | Home | No horizontal overflow |
| 768×1024 | Home | No horizontal overflow |
| 1024×768 | Home | No horizontal overflow |
| 1280×800 | Home and selected informational/legal, topic, news, contact and login pages | Rails hidden on home |
| 1600×900 | Home, selected informational/legal, topic, news, contact and login pages; fixture home and article | Five ad shells on each side, aspect ratio and placement |
| 1920×1080 | Home | No horizontal overflow |

The captured screenshots were full-page except the open mobile menu. Inspection included mobile and wide home, mobile fixture article, contact validation, desktop advertise and the mobile menu. Inspection found a drawer constrained by the sticky header's backdrop filter; the filter was removed and a drawer-height regression assertion added. The complete cross-product of routes, states and viewports has **not** been individually inspected. 1728×1117 geometry is covered by unit tests, not a screenshot.

## Interaction and route coverage

- Chromium suite: home empty state, mobile drawer/Escape, skip link, category active navigation, search validation and query, news filters, branded unknown-route and article 404, static footer routes, contact and auth validation/not-connected state, password visibility, responsive rails and overflow, plus isolated populated fixtures and copy link.
- The production default home, news, category, search and policies show truthful empty or informational content; fixture article templates are tested only on the separate QA server. Contact does not send; the email-client fallback is real. Auth, content persistence, ad serving and billing are not connected.
- Unknown article/category/topic slugs are validated before the streamed response; curl confirmed HTTP 404 with branded content. Stage 4 must replace the article slug lookup with published-content validation.
- Production sitemap, robots and RSS were smoke checked. Pages linked from the footer were checked for successful HTTP responses, not exhaustively for every viewport and state. No fake success was tested or claimed. Pagination with real backend data remains a Stage 4 integration check.
- Console/page errors are checked in selected interaction tests, not all pages. The expected browser resource error from a deliberately requested 404 is excluded only in that 404 test.

## Results and limitations

- Unit tests: 44 passed across five files. Lint and TypeScript: passed. Production and isolated fixture builds: passed. Browser suite: 34/34 passed on the final run (52.7 seconds).
- Vite emitted an advisory about the future native config loader and ESM syntax in the current Vitest config; it did not fail the tests.
- No field Core Web Vitals data, 3G throttling, mid-range device benchmark, comprehensive contrast audit, screen-reader audit, cross-browser/device test or full WCAG 2.2 AA conformance audit was completed. WCAG and p75 LCP/INP/CLS remain targets, not certified or measured outcomes. Perform these checks before launch.
- Review privacy, cookies, terms and advertising disclosures against actual Stage 4 integrations with qualified counsel; the owner must supply business identity, jurisdiction, postal address and applicable billing/refund/tax particulars. Do not invent facts.
- Contact delivery requires a configured Supabase project and a real test; See the 2026-12-09 entry below for the current state.


## Stage 2 progress — 8 December 2026

- `tests/e2e/admin.spec.ts`: 7/7 passed. All eight routes were visited at 360×800, 390×844, 768×1024, 1024×768 and 1440×900, with horizontal overflow checked. Drawer open, Escape, focus return, navigation, section switches and preliminary local JSON validation tested. The production frontend reports that authorization is not connected.
- Public regressions: 27/27 interaction tests passed, including fixture, forms, homepage and navigation after public-shell extraction. Stage 1 screenshot-generation tests were not rerun for this check.


## Repair pass — 9 December 2026

Recorded honestly, including what could not be measured.

| Check | Result |
| --- | --- |
| `npx tsc --noEmit` | pass (0 errors; baseline had 1) |
| `npm run lint` | pass (0 errors, 0 warnings) |
| `npm test` | **99 / 99 pass** across 13 files (baseline 70 / 70) |
| `npm run build` | pass (fonts now bundled locally) |
| Rails geometry unit tests | 14 / 14 pass, including activation boundaries and the inline-script ↔ pure-function equivalence |
| Fair-rotation unit tests | 7 / 7 pass, including a 300-page balance simulation (±3 impressions across 20 advertisers) |
| Creative validation unit tests | 8 / 8 pass (byte sniffing, 16:9, size, destination rules) |
| Master Prompt unit tests | 10 / 10 pass |
| Built-HTML rail check | `/` returns 200 with exactly 10 slots (5 left, 5 right) and one rail per side |
| Admin guard | `/admin` renders the setup screen (no data, no controls) with no credentials |
| Advertiser guard | `/advertiser` renders the closed page with real `/advertise` and `/contact` links |
| `/api/ads/serve` | `{"creative":null}` with no database (house creative path) |
| `POST /api/contact` | 503 `not_configured` with no database — never a fake success |
| `/articles/does-not-exist` | 404 |
| Playwright suites (rails, admin, advertiser, forms, navigation, fixtures, screenshots) | **written, not executed** — no browser can start in this sandbox (missing libnspr4/libnss3; every CDN and apt mirror blocked) |
| Screenshot audit (9 viewports) | **not performed** — requires the same browser |
| Core Web Vitals (p75 LCP/INP/CLS) | **not measured** — no browser; no figure is claimed |
| Hosted Supabase RLS / Storage tests | **blocked** — no Supabase credentials supplied |
| Dodo sandbox checkout + webhook | **blocked** — no Dodo credentials supplied |

Fix list from this pass: rail geometry unified and applied; fifth right slot no longer
clipped; rails activate from geometry (1280×800 and up) instead of a fixed 1600px;
house creative replaces placeholder copy; contact messages stored in Supabase; GA4,
Search Console and Gmail removed; admin and advertiser workspaces server-protected with
real data paths; Master Prompt built, versioned and copyable.
- Production and fixture builds, lint, TypeScript and 44 unit tests passed. Three screenshots (mobile overview, mobile AI Studio, desktop overview) were captured and visually inspected, then deleted immediately per owner request. The 40 route/viewport combinations were also captured in memory and discarded immediately; they were not each visually inspected. The complete state-by-state visual matrix remains outstanding.
- This is an **incomplete Stage 2**, not a finished dashboard: article editor and filters, full record-level batch validation, live-context master prompt editing/copy, data tables, date filters, confirmation flows, detailed settings controls and service wiring are still required. No real backend/auth/data is connected. No comprehensive screen-reader, WCAG, network-error or cross-browser audit has been performed.

## Stage 3 advertiser frontend — 8 December 2026

- Full Playwright suite: **51/51 passed** (Chromium, 1.4 min): 10 advertiser tests, 7 admin tests, 27 public interactions and 7 public screenshot checks. Admin remains the incomplete Stage 2 described above. Lint, TypeScript and production/fixture builds passed; **48/48 unit tests** passed, including 4 advertiser-validation tests. Vitest prints a non-fatal advisory about its future native config loader.
- All five primary advertiser routes plus onboarding/session state were visited at 360×800, 390×844, 430×932, 768×1024, 1024×768 and 1440×900 with overflow and browser console/page-error checks. The five primary routes were also captured at each of those sizes (30 in-memory screenshots), then discarded. Four representative screenshots were visually inspected: mobile creative, mobile profile validation, mobile menu and desktop overview; each was deleted immediately after inspection per owner request. Full state-by-state visual inspection was not completed.
- Browser tests cover menu/Escape/focus return, all five links, profile validation, unsaved clear confirmation, disconnected save, creative file type/decode, actual local preview, long destination, disconnected submit and remove, pricing and disconnected billing. Neither checkout, upload nor saved profile was claimed. OAuth callback is a disconnected message, not an auth exchange.
- Remaining integration: tenant-aware authorization, profile persistence and navigation-safe dirty-state handling, server-side file and URL validation, actual upload/progress/moderation/version history, real account statuses, period filtering and ledger reporting, checkout/portal/payment recovery and webhooks. The current unload/link confirmation does not cover every client-side history navigation path. No comprehensive screen-reader audit, cross-browser/mobile-device testing, WCAG certification, real provider testing or full performance audit has been completed. Do not deploy private data without Stage 4 security.

## Stage 4 preliminary work — 8 December 2026

58/58 unit tests, lint, TypeScript and production build passed; 7/7 admin Chromium tests passed. The 5 database tests use a single-connection PGlite simulation with stubbed auth context, **not** a real Supabase or concurrency test. The local import check does not import or validate against stored history. No full browser regression, provider integration, RLS pgTAP, multi-session capacity race, screenshot matrix or launch audit was completed. No screenshots retained. See `STAGE4_PROGRESS.md` for critical gaps.

### Stage 4 offline continuation

70/70 unit tests passed (including PGlite simulations and mocked import route), and 17/17 admin/advertiser Chromium tests passed. Lint, TypeScript and production build passed. The database functions and API have not been tested against a real Supabase instance, and neither is wired to a user workflow. No screenshots retained. See `STAGE4_PROGRESS.md` for caveats and remaining launch blockers.
### Administrator sign-in page — 9 December 2026

| Check | Result |
| --- | --- |
| `/admin/login` returns 200 with a real form when Supabase is configured; honest setup screen when not | ✅ Verified in unconfigured mode via `next start`; configured branch not exercised (no credentials) |
| Signed-out `/admin` redirect target | ✅ Guard now targets `/admin/login?next=…`; redirect observed only when Supabase is configured, otherwise the setup screen renders |
| Open redirect via `?next=` | ✅ `safeAdminRedirect` unit tests 7/7; `/admin/login?next=https://evil.example` renders no external link or form action |
| Non-admin signed in at `/admin/login` is rejected and signed out | ⚠️ Code path implemented; not executed against hosted Supabase |
| Rate limits (10 IP / 5 min, 5 email / 5 min) | ⚠️ Logic implemented via `rateLimit`; not exercised end-to-end |
| Page excluded from indexing | ✅ `robots: noindex, nofollow` present in served HTML |
| Keyboard/a11y: labelled fields, `aria-describedby` errors, focus to first invalid field, show/hide password, disabled submit | ✅ Implemented; screen-reader run not performed |
| Responsive fit at 360/390/768/1440 | ⚠️ Spec written (`tests/e2e/admin-login.spec.ts`), **not run** — Chromium cannot start here (missing `libnspr4`/`libnss3`) |
| Type check, lint, unit suite, build | ✅ `tsc` 0 errors · lint clean · 106 unit tests / 15 files · build PASS |

### Environment resolution and Master Prompt availability — 9 December 2026

| Check | Result |
| --- | --- |
| `/admin` is not build-baked | ✅ All workspace routes build as `◐`; `next start` with runtime env redirects instead of serving the setup screen |
| Alias resolution (`NEXT_PUBLIC_SUPABASE_ANON_KEY`, `..._PUBLISHABLE_KEY`, `SUPABASE_URL`, …) | ✅ 8 unit tests |
| Missing names are visible, values never rendered | ✅ `/admin/settings` + setup screens list candidates and sources |
| Master Prompt served when the archive is unreachable | ✅ 5 route tests: 200 with `degraded: "not_configured"` / `"context_unavailable"`, prompt always contains the header |
| Master Prompt visible on `/admin` itself | ✅ Card added to Overview; rendered per request |
| Signed-out workspace request returns a real 307 | ✅ `curl`: `/admin` → `307 /admin/login?next=%2Fadmin`, `/advertiser` → `307 /login?next=%2Fadvertiser` |
| Real sign-in against hosted Supabase | ⚠️ Not executed — no credentials, `supabase` connection off |
| Playwright suite | ⚠️ Not executed — Chromium lacks `libnspr4`/`libnss3` |
