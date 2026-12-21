> **Retired / superseded:** Seller dashboard route and shell were removed in the Seller Dashboard Removal & Unified Marketplace UX migration. This document is historical design trace only; use the current canonical routes in `ROUTE_INVENTORY.md`. The protected `/admin` experience is separate and unchanged.

# Account deactivation state — Page Design Specification

## 1. Route and page archetype
- Route/slug: `Documented state within /dashboard/settings (no separate route)`
- Page title: Account deactivation state
- Archetype: Authenticated account workspace; private operational surface.
- Indexability (public/private/noindex): Private; `noindex,nofollow,noarchive`; never include in sitemap. This metadata is not access control.

## 2. Audience and job-to-be-done
Verified account holder considering account deactivation. The requested job is limited to the available account information and does not imply backend capability.

## 3. User intent and entry points
Likely entry points are the account workspace navigation and direct route entry. The user needs clear current location, a safe way back, and truthful next destinations. No route and no actionable mutation now. Future cancel/keep account exits; final confirm requires exact consequences and server response.

## 4. Research evidence
| Source URL | Publisher/date | Accessed | Relevant finding | Applied design decision |
|---|---|---|---|---|
| [Next.js data security](https://nextjs.org/docs/app/guides/data-security) | Vercel / Next.js docs, accessed 20 Dec 2026 | Data access and authorization belong server-side; use minimal DTOs. | No browser-side account or owner assertion. |
| [WCAG 2.2](https://www.w3.org/TR/WCAG22/) | W3C Recommendation, 12 Dec 2024 | Accessibility target for focus, reflow, semantics and controls. | Semantic landmarks, visible keyboard focus and responsive operation are required; visual audit remains pending. |
| [W3C Forms Tutorial](https://www.w3.org/WAI/tutorials/forms/) | W3C WAI, accessed 20 Dec 2026 | Labels, instructions and errors should be associated with controls. | Composer uses visible labels; submission remains disabled. |

## 5. Information architecture and page hierarchy
Explain effects/retained data and listings → confirm identity → confirm consequences → request and report verified outcome. This flow is future only. Keep global account context before page content; put state explanation next to the unavailable information rather than hiding it in a footer.

## 6. Layout composition
Desktop: shared left navigation (~252px), top account bar, content column with 1240px maximum and 32–48px inset; cards use 12–16px gutters. Tablet: nav becomes a slide-in disclosure at 820px, content stays single column where appropriate. Mobile: 16–20px page inset, stack cards/forms and preserve reading order; no horizontal table scrolling is required by the current empty state. The 1440px and 1280px layouts use the same hierarchy; 1024px reduces columns; 768px uses the drawer; 390px and 360px stack content.

## 7. Design tokens and component use
Use the existing `ORINDLE_DESIGN_SYSTEM.md`: Plus Jakarta Sans, forest 950/900/850, lime 500 only for selective actions, neutral 50/100/200, text 900/600, success/warning/danger tokens paired with text. Existing 4px spacing rhythm, 8–24px radii, restrained shadows and 200ms motion apply. No parallel palette or typography. Respect `prefers-reduced-motion`.

## 8. Component inventory
Deactivation danger zone, disclosure, explicit confirmation and eventual server status feedback; current implementation only shows disabled unavailable state. Shared primitives: DashboardShell, DashboardPage, DashboardUnavailable, page introduction, neutral panel, preview status, semantic link/button. Use Lucide icons only as supplementary cues.

## 9. Content and UX writing
Use concise labels, plain language and explicit present-tense state. Say “unavailable because no account data service is connected”, not “you have none”. Never invent an identity, count, listing, conversation, notification, payment, view, verification or completed action. Product prices/limits must exactly match the pricing contract.

## 10. Primary/secondary/destructive actions
No route and no actionable mutation now. Future cancel/keep account exits; final confirm requires exact consequences and server response. No destructive action is executable in this stage. All unavailable actions remain visibly disabled with an adjacent reason, not a dead link styled as active.

## 11. Interaction states
Default: show the known page structure and preview boundary. Hover/focus/active: use existing focus ring and state fill; active route is identified semantically. Disabled: retain readable label and explain missing integration. Loading: future skeleton matching actual data geometry, without false values. Success: none in this frontend. Error: safe, actionable service failure distinct from no results. Empty: only when a successful authorized query confirms zero records. Partial data: show freshness and unavailable subsets. Permission denied: server-authoritative generic denial without leaking record existence. Current state: No deletion/deactivation policy, identity verification, recovery, retention, legal retention, API or support escalation available.

## 12. Responsive behavior
At 1440×900 and 1280×800 keep shell sidebar and content hierarchy. At 1024×768 reduce columns/spacing. At 768×1024 sidebar is a keyboard-operated drawer and overlays may not obscure focused controls. At 390×844 and 360×800 use stacked panels, full-width primary actions and wrapped explanatory copy. No content may require horizontal scrolling; the mobile shell has an explicit close control and backdrop. Avoid sticky elements obscuring focus.

## 13. Accessibility
Target WCAG 2.2 AA, subject to audit. Use one H1, ordered headings, nav/main landmarks, descriptive link names, native controls, associated visible labels and inline help. Sidebar active link exposes `aria-current=page`; menu button exposes `aria-expanded` and responds to keyboard; focus is visible and not entirely obscured. Aim for 44×44px touch targets (minimum SC 2.5.8 24×24px subject to spacing exceptions). Do not rely on color alone. Announce only actual dynamic status; honor reduced motion. Test keyboard and screen reader after implementation.

## 14. Trust, privacy and ethical conversion
All routes are private-intent and noindex but presently have no authentication boundary. The visible preview-only badge must not imply protection. No identifiers or private user information are fabricated. No billing urgency, upgrade pressure, guaranteed performance or misleading “zero activity” state. All future owner actions require server authorization and audit.

## 15. Data and API dependencies
Confirmed in this repository: no dashboard/session/data source; only plan contract Free ₹0, Premium ₹499/month, active listings 10/30 and five photos each. Proposed future contract (not implemented): POST /api/dashboard/deactivation-request proposed only; idempotency, reauthentication, audit, retention/deletion schedule, recovery window and dispute handling required. A server-only DAL must validate session and ownership before returning minimal DTOs. Explicitly distinguish loading, authorized empty, partial, unavailable, error, not-found and permission-denied. Never trust client-supplied owner IDs.

## 16. SEO and metadata
Private page title uses the shared ORINDLE metadata template. Layout sets `noindex,nofollow,noarchive`; no canonical or structured data is needed; omit all dashboard routes from sitemap. Do not expose user details in metadata, URL, logs, or error copy. `noindex` is not authorization.

## 17. Acceptance criteria and test scenarios
present state is disabled and clearly unavailable; no false success; separate request accepted vs completed; accessibility of confirmation dialog. In addition validate requested viewport widths, keyboard navigation, visible focus, no horizontal overflow, and absence of public marketing header/footer. Run lint/typecheck/build and route smoke checks. Browser visual QA must be reported separately.

## 18. Assumptions, unresolved dependencies and status
Known: this is a frontend-only stage; no real session, database, APIs, payment provider, upload store, analytics, messaging, notification or support service is connected. Assumption: future identity and record ownership are decided only server-side. Dependencies: Prompt 6 contracts, server auth/session, DAL, RLS and policies, data retention/privacy decisions, integration tests and production accessibility review. Status: implemented preview surface and specification; not launch-ready.
