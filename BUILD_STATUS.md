# ORINDLE Build Status — Razorpay Subscriptions (in progress)

## Current status (2026-12-22) — supersedes every section below

Branch `arena/27ce2aac-orindle`, branched from `2a6cbea` (hardening merge). Full work order: `docs/repair/RAZORPAY_IMPLEMENTATION_PLAN.md`; design source: `docs/repair/RAZORPAY_INTEGRATION_RESEARCH.md`; revalidation: `docs/repair/CURRENT_LAUNCH_AUDIT.md`.

| Area | State |
|---|---|
| typecheck, lint (0 errors, 4 pre-existing `<img>` warnings), unit+server 22/22, database 36/36, build, audit 0 | PASS |
| Browser journeys | PASS 13/13 incl. new "billing fails closed without an approved payment provider" |
| Load smoke (400 requests per path, concurrency 20) | PASS, 0 errors in 2,400 requests |
| Migration history vs `2a6cbea` | PASS (append-only) |
| Razorpay Subscriptions integration (checkout/verify/cancel, raw-body webhook, reconciliation, billing screens, CSP) | CODE COMPLETE behind fail-closed gate |
| Written Razorpay approval, Test Mode account, hosted staging, email delivery, backup/restore | NOT RUN (BLOCKED on owner accounts/approval) |
| Legal approval (O-01..O-03) | BLOCKED |

Overall: **NOT CERTIFIED** — status label for this work order: **ENGINEERING COMPLETE — EXTERNAL GATES BLOCKED**. Never "production ready". Live mode requires the written approval hard gate (D-55).

---

# ORINDLE Build Status — Launch hardening (in progress)

## Current status (2026-12-22) — supersedes every section below

Branch `arena/3eaf1984-orindle`, branched from `3018238` (the merged server-backed marketplace).

| Area | State |
|---|---|
| typecheck, lint (0 errors, 4 `<img>` warnings), unit+server 15/15, database 29/29, build, audit 0 | PASS |
| Browser journeys | PASS 12/12, 0 skipped (app connected as `orindle_app`) |
| Load smoke (2,000 listings, 400 requests per path, concurrency 20) | PASS, 0 errors in 2,400 requests |
| CI on this branch (push) | PASS, run `51097827070` |
| Migration history check vs `3018238` | PASS (append-only) |
| Hosted Supabase, email delivery, staging, backup/restore | NOT RUN (BLOCKED on owner accounts) |
| Payments, legal approval | BLOCKED |

Overall: **NOT CERTIFIED**. Launch gates: `docs/repair/FINAL_LAUNCH_GATES.md`; evidence: `docs/repair/RELEASE_EVIDENCE.md`; findings: `docs/repair/FINAL_HARDENING_FINDINGS.md`. Text below is history from earlier stages.

### What this stage added
- Least-privilege database roles `orindle_worker` and `orindle_app`; `anon`/`authenticated` keep only `security.*`.
- Staff MFA: enrolment UI at `/mfa`, mandatory second factor for every staff page and action; SQL raises `ORD:mfa_required` when the owner enables `app.require_aal2`.
- Expiry-aware visibility plus a leased worker sweep; notice/consent versions; account erasure with legal hold; grievance clocks; sponsored and price-disclosure rules; invoice-linked payments; email status ordering.
- Server-side policy gate and listing validation, so client-side checks are not load-bearing.
- CI: SHA-pinned actions, gitleaks, append-only migration check, unit/database suites and the load smoke.
- Docs: `docs/repair/FINAL_*` set; refreshed `SECURITY_MODEL`, `TEST_MATRIX`, `RELEASE_EVIDENCE`; `OWNER_ACTIONS_REQUIRED`, `README`, `KNOWN_LIMITATIONS`, `DECISIONS` (D-51–D-53).

---

# ORINDLE Build Status — Seller Dashboard Retirement & Unified Marketplace UX (in progress)

## Current status (2026-12-22) — supersedes every section below

| Area | State |
|---|---|
| Typecheck, lint, unit, database, build, audit | PASS |
| Browser journeys | PASS locally and in CI at 5659c60; two earlier CI failures, see RELEASE_EVIDENCE |
| Hosted Supabase, email delivery, staging, backup/restore | NOT RUN (BLOCKED on owner accounts) |
| Payments, legal approval | BLOCKED |

Overall: INCOMPLETE and not launch ready. Details: `docs/repair/`. Text below is history and describes the earlier frontend-only preview.


Date: 2026-12-20 (UTC)

## Implemented migration
- [x] Removed seller `/dashboard/**` pages, layout, dashboard CSS and seller dashboard shell; 15 old design specs carry a superseded/retired banner.
- [x] Added canonical routes `/post-ad`, `/my-listings`, `/my-listings/[id]/edit`, `/favourites`, `/enquiries`, `/profile`, `/subscription`, `/billing`, `/analytics`, `/settings` with shared marketplace chrome.
- [x] Added permanent 308 route mappings for all listed legacy seller paths, dynamic edit IDs and a seller-only catch-all; query preservation verified. `/admin` is not matched.
- [x] Updated public header to Categories, search, Login and Post an Ad; there are no separate Browse ads or Register header links. Because no verified auth session exists, only the public/signed-out state is rendered; no fake seller shortcuts/avatar/logout.
- [x] Post an Ad opens registration with a safe `/post-ad` return path. The four-stage composer uses the shared canonical taxonomy and local thumbnails. It is explicitly local-only; photos are browser previews, and publish is disabled.
- [x] Added per-route 18-part design specs, route plan, manifest/route/docs updates.
- [x] No files under `app/admin/**`, `components/admin/**`, `lib/admin*`, or admin design specs/contracts were changed.

## Known blocked requirements
- [ ] No verified auth/session, so signed-in navigation, private route gating and logout are not implemented.
- [ ] No listing backend, subcategory/condition schema, supported state/city dataset, Storage, quotas, moderation or draft persistence. Wizard cannot upload/save/publish.
- [ ] My Listings, Favourites, Enquiries, Profile, Billing, Analytics and Settings are truthful unavailable states; Subscription shows only configured plan terms with account/provider status unavailable.
- [x] Targeted Playwright responsive review completed on 73 application routes at 4 viewport sizes (292 route/viewport combinations), plus 9 routes at 20 widths from 280px to 1920px and expanded mobile-menu checks; no viewport overflow, unintended nested horizontal scroll, or interactive clipping was detected. Screenshots were inspected on representative home, pricing and contact layouts. This is not a WCAG conformance claim.
- [ ] Staging access and end-to-end two-user/RLS/provider evidence remain absent.

## Baseline before edits
On the pre-existing worktree (including the prior footer-order fix): `npm test`, `npm run typecheck`, `npm run lint`, `npm run build` (73 routes), `npm audit` (0 vulnerabilities), and `git diff --check` passed. After migration, the first typecheck reported stale generated `.next/types` referring to the removed routes; a fresh `npm run build` regenerated types and passed, followed by clean typecheck/lint.

---

# ORINDLE Build Status — Stage 6: Backend, APIs and Launch Readiness (in progress)

Date: 2026-12-20 (UTC)

## Implemented in this continuation

- [x] Re-inspected repository state, app route inventory, dependencies, existing frontend/API boundaries and project governance docs. Existing ORINDLE app remains intact.
- [x] Reviewed current official Next.js authentication/data security/BFF guidance; Supabase SSR, RLS/grants, Storage and migrations; Resend send/webhook/idempotency; provider docs; Google sitemap/noindex/structured data; W3C WCAG 2.2; and MeitY official listing. Dated sources, applied decisions and limitations: `docs/design/STAGE_6_RESEARCH_AND_DECISIONS.md`.
- [x] Added proposed modular-monolith architecture, route contract inventory and security/state rules: `docs/design/STAGE_6_ARCHITECTURE_AND_API.md`.
- [x] Added INR paise-only domain money utilities (`lib/billing/money.ts`) using `bigint`, strict decimal parsing, safe display formatting and JSON serialization; exact Premium monthly contract is represented as 49,900 paise.
- [x] Added a provider-independent billing interface with explicit fail-closed unavailable outcomes (`lib/billing/provider.ts`). No provider implementation is active and no redirect can imply a verified payment.
- [x] Added focused billing money tests and `npm test` script; installed `tsx` for running them.
- [x] Expanded `.env.example` to document safe public vs server-only settings and leave payment-provider credentials deliberately unconfigured.
- [x] Added staging, deployment, migration and rollback runbook with explicit evidence matrix: `docs/design/STAGE_6_DEPLOYMENT_AND_LAUNCH_GATES.md`.

## Not implemented / blocked

- [ ] No Supabase project or configured credentials; no migrations/schema/RLS have been authored/applied in this continuation, and no backend auth/API/data path has been enabled.
- [ ] Contact API remains 503. No durable message persistence, Resend send/webhook/retry, real mailbox delivery or admin audit integration.
- [ ] No provider-eligible payment adapter, verified webhooks, subscription ledger, refund/cancel lifecycle or Premium activation. Dodo stays disabled.
- [ ] Dashboard/admin remain frontend previews with no server authorization. No listing CRUD/moderation, concurrent quota enforcement, image storage, favourites, support, staff roles or audit persistence.
- [ ] No Supabase, Resend, payment, Vercel, database or staging credentials/connections; no Docker, psql or Supabase CLI was found. Staging launch gate cannot be executed.
- [ ] Full official-source/legal review and all route-level design updates required by final scope need reconciliation against existing manifest; research doc records sources reviewed and gaps, not complete legal review.

## Stage 6 validation state

- [x] `npm test`: 4 billing/money tests passed (exact paise parse, invalid-input rejection, exact formatting/JSON serialization).
- [x] `npm run typecheck`, `npm run lint`, `npm run build` (73 routes generated), `git diff --check`, full `npm audit` (0 vulnerabilities) passed.
- [x] Production HTTP smoke check: `/`, `/pricing`, `/dashboard`, `/admin`, `/contact` returned 200; `POST /api/contact` returned its intentional 503; robots.txt was served. This verifies only the existing frontend and explicit unavailable boundary.
- [ ] No database policy, two-user privacy, auth, listing/quota concurrency, actual upload, admin capability/audit, sandbox webhook/refund/cancel, mailbox delivery, automated accessibility, screen-reader, zoom/reflow or end-to-end checks have run.
- [x] Targeted responsive browser audit completed: 73 routes × 4 viewports, plus 9 routes × 20 widths (280px–1920px) and expanded mobile-menu checks; no viewport overflow, unintended nested horizontal scrolling or interactive clipping detected. This does not establish WCAG conformance.
- Overall launch readiness: **blocked and not claimed**. Do not call this task complete until user-requested staging evidence exists and all design/page requirements are reconciled.

## Exact access needed to continue toward launch evidence

Enable the Supabase connector or provide an isolated staging Supabase project and secure environment configuration through the deployment secret facility. Enable Vercel (currently off) or provide the configured preview/staging deployment access. Provide an approved Resend account/domain, webhook endpoint configuration, and a designated test mailbox. For billing, first obtain written eligibility confirmation for ORINDLE's exact ₹499/month seller-plan model from the selected provider; only then configure sandbox credentials. No secrets should be sent in chat or committed in Git. Provider/counsel owner decisions and the final product legal facts also remain prerequisites.

---

# ORINDLE Build Status — Stage 4: Admin Frontend Preview

Date: 2026-12-20 (UTC)

## Stage 4 implementation and scope

Stage 4 is an **unconnected frontend preview**, not a secure admin console or launch-ready operations system. It preserves public/auth/seller dashboard routes.

- [x] Implemented all 20 requested admin routes and a shared responsive ORINDLE staff shell, separate from `/dashboard`; public chrome is suppressed on `/admin`.
- [x] Added 21 separate 18-part page specs: shared shell plus all 20 requested routes. Research citations and applied decisions are recorded per spec and in the research index.
- [x] Added proposed typed capability, list query, resource/action state and record contracts in `lib/admin-contracts.ts`, plus route presentation metadata in `lib/admin-pages.ts`. Neither defines a connected API or authorization implementation.
- [x] Each page presents explicit staff/data unavailability; unavailable is distinguished from authorized empty. No fake user, listing, counts, payment, support message, audit event, successful action or healthy probe is shown.
- [x] All admin mutations are absent or disabled with an adjacent reason. Payment, moderation, user and configuration changes cannot be submitted.
- [x] Added noindex/nofollow/noarchive/nosnippet metadata; sitemap remains public-only. `noindex` is not authorization. Shell explicitly says client navigation visibility is not authorization.
- [x] Preserved ORINDLE forest/lime/neutral system with compact operations density and mobile disclosure navigation.
- [x] Updated design research index, design system, page manifest, component catalog, MEMORY, DECISIONS, ROUTE_INVENTORY and README.
- [x] Added `docs/design/PROMPT_6_ADMIN_HANDOFF.md` covering proposed contracts, capabilities, server authorization, privacy/RLS options, audit, moderation/payment/support/content/SEO/health dependencies, tests and launch gates.
- [ ] No real staff identity/session, admin API, roles, audit store, CMS, payment provider or health probes exist. Prompt 6 must build/verify these before any operational data or mutation is connected.

## Validation status

- [x] `npm ci` completed; 0 vulnerabilities reported.
- [x] `npm run typecheck` passed.
- [x] `npm run lint` passed with no warnings after cleanup.
- [x] `npm run build` passed; Next.js generated all 20 admin routes (including both dynamic detail routes).
- [x] Production HTTP smoke checks returned 200 for all 20 admin route patterns, verified `noindex`, access-unavailable notice, no public navigation/footer, and no admin URLs in `/sitemap.xml`.
- [x] All 21 admin page specifications contain the required 18 numbered sections; `git diff --check` passed.
- [x] Targeted Playwright responsive review covered these sizes plus additional widths; no viewport overflow, unintended nested horizontal scrolling or interactive clipping detected. Automated accessibility, screen-reader/keyboard, zoom/reflow and end-to-end review remain outstanding.
- [ ] Automated accessibility, screen-reader/keyboard, zoom/reflow and end-to-end review.
- Overall product launch readiness: **not claimed**.

## Prompt 6 blockers

Use `docs/design/PROMPT_6_ADMIN_HANDOFF.md`. Blockers include staff identity/provisioning, server authorization/capability matrix, minimal server-only data access, database grants/RLS if selected, moderation policy/notice/appeal, verified billing/provider/webhooks, support/contact persistence/delivery, CMS and SEO source, append-only audit/retention, real health probes, security/authorization tests and browser/accessibility validation. Frontend visibility, disabled buttons and noindex are not security controls.

---

# ORINDLE Build Status — Stage 3: Seller Dashboard Frontend Preview (retired)

Historical Stage 3 record only. Seller `/dashboard/**` pages and shell were removed by the marketplace UX migration documented at the top of this file. The old validation below predates that removal and does not validate current seller routes. `/admin/**` remains separate and unchanged.

Date: 2026-12-20 (UTC)

## Stage 3 scope and implementation

Stage 3 adds the requested dashboard presentation only. It is **not authenticated access, a complete product, or launch readiness**. Existing Stage 1 public pages and Stage 2 frontend-only auth are retained.

- [x] Added 13 requested route surfaces: `/dashboard`, `/dashboard/listings`, `/dashboard/listings/new`, `/dashboard/listings/[id]/edit`, `/dashboard/favourites`, `/dashboard/enquiries`, `/dashboard/analytics`, `/dashboard/subscription`, `/dashboard/billing`, `/dashboard/profile`, `/dashboard/settings`, `/dashboard/notifications`, `/dashboard/support`.
- [x] Added shared responsive sidebar/topbar shell and explicit Preview only marker; public marketing chrome/footer are hidden on dashboard routes. Mobile nav is a disclosure drawer with named controls and active route semantics.
- [x] Added distinct unavailable states; never fabricate a profile, listing, count, favourite, enquiry, view, billing row, notification, support case, subscription status, or success. Missing integration is not presented as a confirmed empty account.
- [x] Listings include explicit status selector labels; owner-sensitive edit, publish, pause, delete, and upload actions are unavailable. Free/Premium active limits remain informational. Listing form is local-only, never submits/saves/uploads.
- [x] Subscription presents only current contract facts: Free ₹0; Premium ₹499/month; 10/30 active listing limits; up to 5 photos each. No checkout, activation, cancellation or payment action. Policy/provider/legal terms are not assumed.
- [x] Documented account deactivation in `/dashboard/settings` as a disabled state, not a new route or mutation.
- [x] Created 15 separate 18-part specs: 13 routes + shell + deactivation state. The “14 files” count conflicts with the explicitly requested 13 routes + shell + deactivation (15); all enumerated surfaces were covered and the reconciliation is documented in the manifest.
- [x] Updated design system, research index, page manifest, component catalog, MEMORY, DECISIONS and ROUTE_INVENTORY.
- [x] Added proposed Prompt 6 API/data/state/security/dependency handoff at `docs/design/PROMPT_6_DASHBOARD_HANDOFF.md`.
- [x] Dashboard metadata is `noindex,nofollow,noarchive`; sitemap remains unchanged and excludes dashboard routes. Metadata is not authorization.
- [ ] No session, dashboard backend/API, server authorization, RLS, payment provider, storage, messaging, analytics, notification or support integration is present. Routes are previewable without authentication; do not connect private records before Prompt 6 security work.

## Stage 3 research sources

Directly reviewed NN/G usability heuristics and complex application guidance, NN/G data-table design, Baymard public product-list/filtering research (ecommerce analogy only), W3C WCAG 2.2 target-size and focus-not-obscured understanding pages, W3C Forms and notification tutorials, WAI-ARIA disclosure pattern, current Next.js auth/data-security guidance, Supabase RLS and Storage access-control guidance, Google Search Central `noindex`, RBI Digital Payments—E-mandate Framework, 2026 and FTC's Feb 2026 rule update (U.S.-specific). Source dates, limitations and applied decisions are in `docs/design/DESIGN_RESEARCH_INDEX.md`. FTC content is not India legal advice; RBI source is not legal/provider approval.

## Validation status

- [x] `npm ci` completed with 0 reported vulnerabilities; sequential `npm run typecheck`, `npm run lint`, `npm run build`, and `git diff --check` passed after final Stage 3 changes.
- [x] Production HTTP smoke checks returned 200 for all 13 dashboard routes, confirmed dashboard shell + `noindex` + no public footer, and verified dashboard URLs are absent from `/sitemap.xml`.
- [ ] Browser visual QA and actual viewport review at 1440×900, 1280×800, 1024×768, 768×1024, 390×844 and 360×800: not performed. Do not claim visual inspection or WCAG conformance.
- [ ] Automated accessibility audit, screen-reader QA, and end-to-end tests: not performed.
- Overall product launch readiness: **not claimed**.

## Prompt 6 handoff

Use `docs/design/PROMPT_6_DASHBOARD_HANDOFF.md`. Key blocking work: real session and protected route checks, server-only DAL, user/owner-derived authorization, database grants + RLS and allow/deny tests, safe DTOs, listing/storage lifecycle and quotas, messaging/support contracts, analytics definition/retention, notification preferences, subscription provider/mandate/legal confirmation and verified webhooks, account deactivation/retention/recovery rules, security tests, and browser/accessibility validation. Do not treat any proposed endpoint/schema as an existing contract.

## Stage 1 and 2 history

Earlier validation outcomes for public routes and auth UI are historical and do not validate Stage 3. Stage 1 public pages and Stage 2 auth routes remain frontend-focused; auth forms do not authenticate or create sessions. Consult `MEMORY.md`, `DECISIONS.md`, `ROUTE_INVENTORY.md`, page specs, and the full binding design skill source before the next stage.

## Stage 5 — Legal and System Frontend (2026-12-20)

### Completed in this stage
- Added seven requested legal/policy routes: `/terms`, `/privacy`, `/cookies`, `/refund-policy`, `/prohibited-items`, `/community-guidelines`, `/grievance`. They display an explicit unavailable notice (not placeholder policy text), are `noindex,nofollow`, and are not added to the sitemap.
- Added static system/recovery routes for unauthorized/access unverified, session status, maintenance/service status, listing unavailable, rate-limit unconfirmed, checkout success/pending/failed status, and email send/verified/expired/failed states. Root and route App Router error boundaries provide recovery UI. No status is asserted without a source of truth.
- Extended Help, Safety Tips, Contact, Not Found, Auth Error and Session State design specs in place. Created one separate 18-part design spec per each of 20 new legal/system routes or states.
- Added design research sources/limitations, component catalog entries, legal-route inventory, publication blockers, owner fact checklist and detailed Prompt 6 handoff.
- Contact API remains explicit 503. No user-visible message delivery or grievance acceptance is claimed.

### Blocked / not implemented
- Seven policy texts are not published. Entity identity/jurisdiction, counsel-approved terms, privacy/data map and retention, cookie/vendor inventory, refund/subscription lifecycle, prohibited-item/community rules, grievance officer/contact/process/timelines all require owner facts and qualified counsel. See `docs/design/LEGAL_PUBLICATION_BLOCKERS.md`.
- No auth/session/authorization, listing state, email provider/token verification, payment provider/webhook, rate limiter, service health source, contact persistence/delivery or grievance intake is connected. Checkout success page expressly does not confirm payment, activation or receipt.
- Complete DPDP Rules/corrigendum/current law and applicability review remain incomplete. Consumer Affairs e-commerce rules PDF retrieval returned HTTP 500; underlying text and applicability are unverified. No legal applicability conclusion or grievance deadline appears in product UI.

### Validation state for Stage 5
- At the time of this status entry, typecheck/lint/build, route smoke tests and `git diff --check` are **not yet run** for Stage 5.
- Required viewport review at 1440×900, 1280×800, 1024×768, 768×1024, 390×844 and 360×800, keyboard/screen-reader audit, accessibility conformance and legal counsel review are not performed. Do not claim responsive/accessibility conformance or launch readiness.
- Prompt 6 handoff: `docs/design/PROMPT_6_LEGAL_SYSTEM_HANDOFF.md`.

### Stage 5 post-implementation validation update (2026-12-20)
- `npm ci`: passed; 342 packages audited, zero vulnerabilities reported.
- `npm run typecheck`: passed.
- `npm run lint`: passed.
- `npm run build`: passed on Next.js 15.5.31; all 73 static pages generated and new routes compiled.
- All 20 new Stage 5 specifications checked for exactly 18 numbered sections.
- Production-server HTTP smoke checks: legal/system routes returned expected 200; unknown route returned 404; routes rendered their H1 and noindex metadata; all seven legal routes were absent from sitemap; `/api/contact` POST returned 503.
- `git diff --check`: passed.
- **Still unverified:** Browser visual review, six viewport checks, keyboard/screen reader audit, accessibility conformance, legal counsel review, legal applicability, owner facts, backend/provider integrations, production runtime/cookie inventory, and launch readiness.

## Follow-up UX, policy content and guide update

- [x] Added Ahmedabad, Kolkata and Jaipur to the shared city selector configuration used by search and city routes; aligned the mobile location selector to the left.
- [x] Kept the selected category visible in the search bar after applying the refine-search filter and preserved the category in subsequent searches.
- [x] Removed the Help search/filter card and the specified About-page notice.
- [x] Replaced the seven legal/policy unavailable shells with product-grounded user-facing summaries. The refund policy states no refunds, subject to non-waivable legal requirements; grievance content states the owner-provided 1–4 hour initial response target but does not imply successful receipt.
- [x] Added four practical Guides articles and linked their routes in the sitemap.
- [x] Removed the specified Contact card; displayed the 1–4 hour response target with an explicit note that the contact endpoint is not connected and cannot confirm receipt.
- [x] On tablet widths, moved Price range beside Category and styled Clear filters as a matching neutral-grey button beside Apply filters. Replaced lime focus/selection rectangles with neutral focus outlines while retaining keyboard focus visibility.
- [ ] Policy summaries remain noindex and out of the sitemap pending owner verification of missing operational details and qualified legal review. Verified grievance officer/contact information and a working intake channel remain unavailable; privacy/data-retention and production-cookie inventories require deployment review.
