# ORINDLE Shared Project Memory

## Product
- ORINDLE is an India-first all-category classifieds marketplace, direct buyer/seller transaction model; it is not cart/checkout commerce.
- Buyers browse/contact free; ORINDLE takes no commission on completed sales.
- Free ₹0: up to 10 active listings and 5 photos each, standard placement, basic profile, enquiries, Call/WhatsApp, manage/edit.
- Premium ₹499/month: up to 30 active listings and 5 photos each, clearly disclosed featured placement, seller storefront, enquiries, Call/WhatsApp, analytics, priority support.
- Website only. No app badges. No fabricated inventory, metrics, testimonials or verification.
- Contact submissions are meant for tejassutar.business@gmail.com via Resend, with persistence and delivery tracked independently.

## Design authority
- The attached `orindal-inspired-universal-ui-design-skill.md` was read in full and copied to `docs/design/ORINDAL_DESIGN_SKILL_SOURCE.md`.
- `docs/design/ORINDLE_DESIGN_SYSTEM.md` applies its forest-green/lime/white visual DNA, Plus Jakarta Sans preference, spacing and rounded surfaces, restrained motion, accessibility and page-specific archetype guidance. Do not replace with generic/Geist aesthetic.
- User-supplied Orindal homepage screenshot is the visual reference for its design system, UI/UX and font, not a dimensions/pixel-size template. Current homepage uses a verified alpha-transparent hero collage enlarged within its right-hand column plus ten locally generated category images; all are illustrative and never represent live listing inventory. Shared interior page headers, breadcrumbs, cards/focus states and process bands now carry the forest/lime visual language. Listing, guide, saved-item and 404 states have clearer page intros and recovery actions. The seller-plans panel shows distinct Free and Premium summary cards with exact prices, listing/photo limits and clear links to full details. Search and category detail now share a responsive listing workspace: on desktop, filter controls sit in a dedicated left card beside results; tablet/mobile stack the filters above results. Sorting lives with results, filters are GET/URL-backed, and empty inventory remains explicit. The homepage uses a larger crop of the existing transparent hero artwork and hides it on mobile. The newly generated close-packed hero candidate has a flattened checkerboard (no alpha), so it remains unintegrated; do not key it into the page because earlier experiments left visible artifacts. A second ten-image batch of extension category-art candidates is stored in `public/categories/extended/` and intentionally is not wired into the active taxonomy pending operator review. Twenty total images have now been generated in two batches; wait for another explicit “continue” before any more.

## Current implementation (Stage 1)
- Next.js App Router + TypeScript + Tailwind CSS 4, app-level CSS tokens, Lucide icons.
- 17 public route families documented and implemented, plus a shared not-found system-page design spec; 18 page specifications total. Route-level details in `ROUTE_INVENTORY.md` and `docs/design/PAGE_DESIGN_MANIFEST.md`.
- No connected Supabase, authentication, CMS, payment provider, listing data or production contact service; no secrets in source.
- `/api/contact` is an explicit 503 integration boundary. Contact form must not show success.
- Category names are starter product configuration, not user-generated inventory and need operator taxonomy review.
- Seller/account CTA controls are unavailable pending auth/seller tools. Auth/dashboard/admin/legal/backend stages remain deferred.

## Latest continuation status (2026-12-20)
- Implemented desktop-left filter cards on `/search` and `/categories/[slug]`; filter GET state is retained, sort is beside the results heading, and layouts stack at tablet/mobile breakpoints. Empty inventory is stated plainly; no listings/counts are fabricated.
- Replaced the previous hero asset with the user's new close-packed collage at `public/marketplace-hero-v2.webp` (new URL to bypass stale image caches). The supplied Photoroom PNG has genuine RGBA alpha; the integrated optimized WebP was checked for alpha (range 0–255, transparent corners). The earlier checkerboard/RGB candidates were removed. Hero remains enlarged on desktop/tablet and hidden on mobile; the latest pass reduced top and bottom hero spacing at desktop, tablet and mobile breakpoints.
- Latest checks passed: `npm run typecheck`, `npm run lint`, `npm run build`, `git diff --check`, `npm audit --omit=dev` (zero vulnerabilities), plus HTTP smoke checks for search/category pages and hero asset.
- Browser/viewport visual QA remains outstanding; no browser executable is installed. Do not claim launch readiness.

## Stage 2 authentication frontend (2026-12-20)
- Added `/login`, `/register`, `/forgot-password`, `/reset-password`, `/verify-email`, `/auth/callback`, and `/auth/error`; sign-out/expired/revoked session experiences are documented in `docs/design/pages/SESSION_STATE_DESIGN.md` without adding another route.
- Added one separate, 18-part design spec for each of the seven routes plus the session-state spec. Design research is recorded first in `docs/design/DESIGN_RESEARCH_INDEX.md` and these documents.
- Auth UI is strictly frontend-only: no provider, no Server Actions/API, no session, no email send, no account creation, no password update, no successful authentication. Forms only run local validation and explicitly report no request/data mutation. Password values are transient component state; not stored or sent.
- Auth utility pages hide the public marketing header/footer, use focused ORINDLE styling, and emit noindex/nofollow metadata. Header Sign in now links to `/login`; Post an ad stays unavailable until seller tools integrate.
- `next` is constrained to same-origin relative paths in `lib/auth.ts` and untrusted query parameters are sanitized by `middleware.ts` before page/RSC rendering. `/auth/error` maps only fixed safe `reason` strings and never renders raw provider error/token values. No client role/account-status/authorization decision is made.
- Prompt 6 must implement provider-backed Supabase SSR only after project configuration is available, server-side validation/authorization, cookies/session refresh/revalidation, safe callback exchange/redirect allowlist, SMTP/recovery, account enumeration protections, sign-out/expiry/revocation, and security/rate-limit policy. Supabase connector is off in this workspace.
- Auth research includes current Next.js, Supabase SSR/password/OTP, WCAG 2.2 accessible authentication, NN/G usability, Baymard account UX, and Google noindex guidance. Sources and their limitations are indexed in `docs/design/DESIGN_RESEARCH_INDEX.md`.
- Stage 2 must not be described as launch readiness. `npm ci`, typecheck, lint, production build, diff check, and HTTP security smoke checks passed. Browser screenshot/visual QA remains unverified because browser tooling was not available. Run dependency install and sequential validation before handoff.

## Handoff constraints
- Read `BUILD_STATUS.md`, `DECISIONS.md`, `ROUTE_INVENTORY.md`, this memory, design docs and source skill before later work.
- Prompt 6 remains integration authority; define real API contracts, RLS, payment eligibility/approval, contact persistence + Resend outcomes, state models and launch readiness.
- Never store secrets or service-role credentials in client code or Git. Use secure integration/environment facilities.

## Stage 3 authenticated dashboard frontend (2026-12-20)
- Implemented the 13 requested `/dashboard*` route surfaces, one shared responsive shell, and an in-settings deactivation unavailable state (not a separate route). 15 separate 18-part specifications cover the 13 routes + shell + deactivation state; the checklist's “14” count is reconciled as inconsistent with its explicit enumeration (13 + 2 = 15), so no surface was omitted.
- Dashboard shell preserves the existing ORINDLE skill: Plus Jakarta Sans, forest/lime/neutral tokens, compact operational density; it hides public marketing chrome and provides persistent desktop nav / mobile disclosure nav, preview label, skip-link/main support and marketplace exit.
- The routes are frontend preview surfaces, not access controlled/authenticated. `middleware.ts` remains an auth-utility query sanitizer only. Metadata is noindex/nofollow/noarchive, which is not authorization.
- No user, listing, favourites, enquiry, analytics, subscription state, billing row, profile, notification, support case or success was fabricated. Data-less surfaces say unavailable rather than empty or zero. Listing statuses and caps are documented; 10/30 active caps remain informational until server enforcement. Free ₹0, Premium ₹499/month and five photos/listing follow the existing contract; billing/activation/cancellation are unavailable.
- New-listing inputs are a local layout preview only; save and upload are disabled. Edit route does not reveal an arbitrary ID record. Deactivation is a disabled state within `/dashboard/settings`, not a route or account mutation.
- Prompt 6 integration proposal and dependencies: `docs/design/PROMPT_6_DASHBOARD_HANDOFF.md`; research findings and source limits: `docs/design/DESIGN_RESEARCH_INDEX.md`; route-by-route specs: `docs/design/pages/DASHBOARD_*_DESIGN.md`.
- Stage 3 checks passed: `npm ci` (0 reported vulnerabilities), sequential typecheck, lint, production build, `git diff --check`, and HTTP 200/noindex/shell/sitemap smoke checks for all 13 dashboard routes. Required responsive viewport and browser visual QA remain undone; do not claim browser accessibility or visual conformance or launch readiness.

## Stage 4 Admin operations frontend (2026-12-20)
- Added 20 requested `/admin` route surfaces plus a responsive shared admin shell; public SiteChrome is suppressed on `/admin`. The staff workspace remains distinct from seller `/dashboard`.
- Created 21 separate mandatory 18-part specs: shell + all 20 routes in `docs/design/pages/ADMIN_*.md`; route manifest, component catalog, operational design system, research index, route inventory and project decisions updated.
- Added `lib/admin-contracts.ts` and `lib/admin-pages.ts` as typed **proposals only**: capability identifiers, discriminated resource/action states, privacy-conscious record shapes and page scopes. They do not call a service or authorize anything.
- No known staff identity/session, admin API/data, actual roles, audit service, CMS, payment provider or system probes. Every route explicitly reports access/data unavailable, not empty. No metrics, records, success, healthy signals or real staff capabilities are fabricated. Actions are absent or disabled.
- Shell explicitly states navigation visibility is not authorization. Admin metadata is noindex and public sitemap excludes admin URLs, but neither is a security boundary. Middleware does not enforce admin access.
- Product terms remain exact: India-first direct classifieds, no sale commission, Free ₹0, Premium ₹499/month, Premium only after verified payment. No billing/provider claims introduced.
- Prompt 6 integration handoff: `docs/design/PROMPT_6_ADMIN_HANDOFF.md`; it specifies typed contracts, staff capabilities, server-side authorization, privacy/RLS options, audit, data states, moderation notice/appeal, financial/support/content/system dependencies, tests and launch gates.
- Stage 4 validation passed: `npm ci` (0 vulnerabilities), typecheck, lint (no warnings), production build, `git diff --check`, 18-section count for 21 specs, and production HTTP smoke checks for all 20 admin route patterns (200, noindex/access notice/no public chrome; admin absent from sitemap).
- Browser visual/responsive/accessibility QA has not been performed; do not claim conformance or launch readiness.

## Stage 5 Legal and System Frontend (2026-12-20)
- Added seven legal/policy routes with truthful unavailable notices only: `/terms`, `/privacy`, `/cookies`, `/refund-policy`, `/prohibited-items`, `/community-guidelines`, `/grievance`. They are noindex and omitted from sitemap; no legal boilerplate or adopted policy is presented.
- Added recovery/status routes `/unauthorized`, `/session-expired`, `/maintenance`, `/listing-unavailable`, `/rate-limited`, `/checkout/success`, `/checkout/pending`, `/checkout/failed`, `/email/verification-sent`, `/email/verified`, `/email/expired`, `/email/failed`, plus route and root error boundaries. They do not verify backend state or imply payment, email, session, listing, availability or rate-limit outcomes.
- Extended Help, Safety, Contact, Not Found, Auth Error and Session State design specs in place. Added 20 independent 18-part specs for new routes/states. Details: `docs/design/PAGE_DESIGN_MANIFEST.md`, `ROUTE_INVENTORY.md` and `docs/design/pages/`.
- `/api/contact` remains 503. The contact and grievance UI must not claim message delivery/receipt.
- Legal source research/limitations: `docs/design/DESIGN_RESEARCH_INDEX.md`; owner/counsel blockers: `docs/design/LEGAL_PUBLICATION_BLOCKERS.md`; Prompt 6 dependencies: `docs/design/PROMPT_6_LEGAL_SYSTEM_HANDOFF.md`.
- MeitY commencement Gazette reviewed: staged DPDP commencement dates are 13 Nov 2025, 13 Nov 2026 and 13 May 2027 for the specified groups. This is not an applicability assessment. Complete Rules/corrigendum/current status and counsel review remain open. Consumer Affairs official listing was reviewed but Rules PDF fetch failed HTTP 500; no e-commerce/grievance legal conclusion is applied.
- Validation of Stage 5 has not yet run at this point in work; browser viewport, accessibility, counsel, launch-readiness remain unverified/blocked. Update this status after checks; do not claim launch readiness.
- Stage 5 validation update: `npm ci` passed (342 packages, zero vulnerabilities reported), typecheck/lint/build passed, all 20 new specs have exactly 18 numbered sections, production HTTP smoke checks passed for the new routes/noindex/legal sitemap exclusion/contact 503/404 behavior, and `git diff --check` passed. Browser viewport/accessibility QA and legal/backend review remain unverified; do not claim launch readiness.

## Stage 6 continuation (2026-12-20 UTC)
- Re-inspected current routes, existing preview boundaries, package/dependency state and governance docs. Current branch had a workspace-only `google_drive/` attachment from the prior tool retrieval; it was left untouched.
- Reviewed official Next.js auth/data-security/BFF guidance; Supabase SSR/RLS/grants/Storage/migrations; Resend send/webhooks/idempotency; Razorpay/Cashfree/Dodo materials; Google Search Central sitemap/noindex/structured-data; W3C WCAG 2.2; and MeitY official DPDP Rules listing. Dated source log, applied decisions and unresolved limits: `docs/design/STAGE_6_RESEARCH_AND_DECISIONS.md`.
- Added proposed modular monolith / DAL / endpoint security contract at `docs/design/STAGE_6_ARCHITECTURE_AND_API.md`; no API endpoint was enabled and `/api/contact` remains 503.
- Added exact INR integer-paise utility `lib/billing/money.ts` and fail-closed provider-independent billing interface `lib/billing/provider.ts`. `PREMIUM_MONTHLY_PRICE` is 49,900 paise. No adapter or payment credential is enabled.
- Added `tests/billing-money.test.ts`, installed `tsx` as a development dependency, and introduced `npm test`. Four unit tests passed. Typecheck, lint, production build (73 routes), full npm audit (0 vulnerabilities), and `git diff --check` passed. Production HTTP smoke returned 200 for `/`, `/pricing`, `/dashboard`, `/admin`, `/contact` and intentional 503 for POST `/api/contact`.
- Expanded `.env.example` to distinguish public Supabase URL/publishable key from server-only Supabase/Resend secrets; payment credentials intentionally absent pending written provider approval.
- Added deployment/migration/rollback and evidence runbook `docs/design/STAGE_6_DEPLOYMENT_AND_LAUNCH_GATES.md`; updated README, BUILD_STATUS, DECISIONS and ROUTE_INVENTORY.
- No migrations, RLS, Supabase clients, auth flows, APIs, contact persistence, Resend worker/webhook, listings/quota, Storage uploads, admin capabilities/audits, payment adapter, provider webhook, SEO inventory integration or actual launch/deployment are implemented.
- Supabase, Vercel were off; environment scan found no backend/provider deployment settings. Docker, `psql`, Supabase CLI and browser executables absent. No staging/production or provider verification could be executed. Launch is blocked, not complete. See BUILD_STATUS and Stage 6 deployment gate.
