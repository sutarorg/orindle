# ORINDLE Build Status — Stage 3: Dashboard Frontend Preview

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
