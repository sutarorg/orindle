# Seller experience redesign — implementation status

Branch: `arena/8467a4bf-orindle` (from `81212f17bd8f4a6d8b1e0c01957234a308a46542` on `main`).
Date: 25 December 2026. Honest scope record: "Done" means implemented and verified against real code, embedded Postgres + real Chromium browser checks, WCAG 2.2 AA Axe scans, and multi-viewport visual inspection. Production launch certification remains **NOT CERTIFIED** (external gates listed below).

## 1. Account Pages Redesign (7 Routes)

| Route | Status | Implementation & Verification Evidence |
|---|---|---|
| `/my-listings` | Done | Compact header + `Post an Ad` CTA, real quota/allowance progress from `my_plan()`, **exactly 3 visible filter tabs (`All`, `Active`, `Under review`)** — "Drafts & inactive" removed from UI while draft, paused, rejected, sold, expired, and removed listings remain visible under `All` with accurate badges & permitted actions; legacy `?group=inactive` falls back safely to `All`; image-first cards, legible reviewer rejection notes, contextual action menu, accessible confirmation dialog for Delete/Mark sold, persistent feedback when deleting the last item. Verified in `tests/account-redesign.test.ts`, `tests/e2e/account-redesign.test.ts` (WCAG 2.2 AA clean @1440 & @360), and before/after screenshots. |
| `/enquiries` | Done | Single-DOM responsive two-pane inbox (desktop/tablet `≥900px`) and dedicated list → detail with `Back to enquiries` + deep link `?scope=&id=&q=` + browser Back/Forward support on mobile. Real `Reply by email` / `Reply by phone` strictly per `reply_preference`, real listing context, `Mark as read` / `Mark as replied` / `Mark as closed` via `updateEnquiry` + layout badge revalidation. Zero fake chat. Verified live & in E2E (WCAG 2.2 AA clean @1440 & @360, `enquiries-selected-{1440,360}.png`). |
| `/favourites` | Done | Responsive image-led saved listing grid matching public listing cards, real data only (safe RLS join to `listings`, `categories`, `listing_images` — no schema migration), accurate count, available vs unavailable distinction (unavailable listing renders non-linked card with safe `Remove` via `setFavourite`), empty state with browse/search CTA, live confirmation (`Removed from favourites.`) preserved even after removing the final item. Verified in DB/RLS, live browser & E2E tests. |
| `/profile` | Done | Organised workspace with top identity & live public preview card (initials avatar, display name, `@username`, city/state, `View public profile` link), grouped sections (`Public profile`, `Location`, `Contact preferences`, `Enquiry notifications`), explicit Public vs Private badges & callout, visible labels/helper/inline validation, preserved `updateProfile` action, pending/double-submit guard, input retention on error, responsive mobile header stacking. Verified in live browser & E2E tests (WCAG 2.2 AA clean @1440 & @360). |
| `/subscription` | Done | High-clarity Free vs Premium (exactly 2 aligned cards) from canonical `lib/marketplace.ts` (`₹0/forever`, `₹499/month`), Premium CTA inside Premium card wired to existing `CheckoutButton` / `/api/billing/checkout` (Razorpay only) and respecting `paymentsGate()` (disabled + plain explanation when gate closed), coherent status area (fixed `current_period_end` column bug in `lib/subscription-status.ts`), recurring/cancellation/direct-payment terms, no dark patterns. Verified in unit, live browser (Free gate closed + Active Premium) & E2E tests (WCAG 2.2 AA clean). |
| `/analytics` | Done | Preserved Premium gate (Free users see plain explanation + subscription CTA, never seller analytics data), default clearly labelled 30-day window, real summary cards, lightweight responsive SVG/CSS daily views + enquiries chart from real `listing_view_daily` and `enquiries.created_at` (continuous 30-day series, `ResizeObserver` responsive layout, keyboard/prev-next day stepper), expandable accessible daily data table `<details>`, sortable per-listing performance, zero horizontal scroll down to 320px. Fixed ARIA `aria-prohibited-attr` on SVG `<rect>`. Verified Free & Premium in live browser & E2E tests (WCAG 2.2 AA clean @1440 & @360). |
| `/settings` | Done | Deliberate settings centre with overview jump chips, Profile/contact visibility link (without duplicating full profile form), `Account & security` (`changeEmail`, `updatePassword`), `Privacy & data` (JSON export, `requestPrivacy`, legal notices), standalone `Session` (`Sign out`), and separated `Danger zone` (`deactivateAccount` with consequence copy, typed `DEACTIVATE` + explicit confirmation dialog). Preserved all server actions, double-submit guards, recoverable input retention. Verified in E2E Subtest 12 & `tests/e2e/account-redesign.test.ts` (WCAG 2.2 AA clean). |

## 2. Site-Wide Scrollbars, Overflow & Preserved Prior Work

| Area | Status | Evidence |
|---|---|---|
| Signed-in desktop header icons, real `new` Enquiries badge, mobile 5-item bottom bar + raised Post an Ad + Profile sheet, `lib/account-menu.ts`, no repeated account-navigation row, pointer vs `:focus-visible` focus | Preserved | Prior work intact; not reintroduced account tabs/shortcut chips. |
| Site-wide scrollbar visibility without disabling scroll or hiding content | Done | Removed `overflow-x: clip` from `html`/`body` (`overflow-x: visible`); added `scrollbar-width: none` + WebKit `::-webkit-scrollbar` hiding site-wide and on internal scroll regions (`.enquiries-list-scroll`, `.analytics-table-wrap`, `.admin-table-wrap`, `.table-wrap`) with accessible labels, `tabIndex={0}`, visible counts, and `scroll-padding`. Verified native vertical/keyboard scrolling works and `scrollWidth <= clientWidth` across all 12 viewports (`320`–`1920`, `667x375` landscape, `720x450` 200% zoom). |
| Public, billing, admin & pricing regression scope | Verified | `/`, `/pricing`, `/billing`, `/categories`, `/search`, and full ~75-route `journeys.test.ts` suite pass with zero horizontal overflow and zero Axe violations. |

## 3. Design Specs, Research & Visual Verification

| Deliverable | Status | Location |
|---|---|---|
| External research & design decisions | Done | `docs/design/redesign/RESEARCH_AND_DECISIONS.md` |
| Manifest & route-to-functionality map | Done | `docs/design/redesign/MANIFEST.md` |
| Per-page design specs (all 7 routes) | Done | `docs/design/redesign/pages/{MY_LISTINGS,ENQUIRIES,FAVOURITES,PROFILE,SUBSCRIPTION,ANALYTICS,SETTINGS}.md` |
| Genuine Before (`81212f1`) vs After screenshots & 12-viewport metrics | Done | `test-results/before-after/{before,after}/` (gitignored; captured from live builds across 12 viewports × 12 route/state combinations) |

## 4. Remaining External / Launch Gates (Honest Status)

Production launch status remains **NOT CERTIFIED** (no unverified claims):
- Hosted Supabase production project, Auth/Storage production config, Resend production domain, and staging/production deploy access were not available in this workspace sandbox.
- Razorpay live merchant approval / live credentials (and O-01..O-03 legal/policy approvals, backup/restore drill, manual screen-reader/keyboard sign-off, and real-card payment verification) remain **BLOCKED** pending owner credentials and written approvals. `paymentsGate()` remains fail-closed.
