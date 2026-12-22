# Unified Marketplace Header — Page Design Specification

## 1. Route and page archetype
- Route/slug: Shared root chrome (`components/site.tsx` / `components/site-chrome.tsx`)
- Page title: Unified Marketplace Header
- Archetype: Public marketplace global navigation; not a seller dashboard shell.
- Indexability: Private / `noindex,nofollow`.

## 2. Audience and job-to-be-done
Signed-out marketplace visitors and future authenticated sellers; only the signed-out state is implementable until server-verified auth exists. Primary job: understand the current safe state and reach the next valid action without implying access or data that has not been verified.

## 3. User intent and entry points
All public pages, seller account destinations and `/post-ad`; `/admin` is explicitly excluded from public chrome. The canonical path remains on the single ORINDLE domain.

## 4. Research evidence
| Reference URL | Publisher/date | Verification | General design principle | Applied design decision |
|---|---|---|---|---|
| [WCAG 2.2](https://www.w3.org/TR/WCAG22/) | W3C Recommendation (publication date listed in source) | Reference not fetched during this task | Accessibility requirements need testable criteria across desktop/mobile. | Use semantic controls, visible focus, labels, non-color status, keyboard operation and reduced-motion support; visual implementation is not conformance evidence. |
| [Forms Tutorial](https://www.w3.org/WAI/tutorials/forms/) | W3C WAI (date not stated here) | Reference not fetched during this task | Labels, instructions, logical grouping and meaningful validation support form completion. | Wizard uses visible labels and local validation; no service operation is claimed. |
| [Next.js authentication](https://nextjs.org/docs/app/guides/authentication) | Next.js living documentation | Reference not fetched during this task | Authentication, session management and authorization are separate concerns. | No verified auth exists in this checkout; keep seller data/writes unavailable and do not simulate a signed-in header. |
| [NN/g usability heuristics](https://www.nngroup.com/articles/ten-usability-heuristics/) | Nielsen Norman Group (publication metadata not checked) | Reference not fetched during this task | Status visibility, user control, error prevention and recovery are common usability principles. | Show unavailable vs empty distinctly; retain local wizard inputs while moving between steps. |
| [Google noindex guidance](https://developers.google.com/search/docs/crawling-indexing/block-indexing) | Google Search Central (living documentation) | Reference not fetched during this task | `noindex` is not an access control. | Keep account/wizard routes noindex and still treat authorization as absent. |

## 5. Information architecture and page hierarchy
Left ORINDLE brand → Categories → compact keyword search → Login → lime Post an Ad. No standalone Register link is shown; Post an Ad leads to registration with a safe return path. Mobile keeps brand, Post an Ad and menu; menu contains search and public navigation.

## 6. Layout composition
Desktop aligns to the 1240px container; one row with nav/search/actions. Tablet hides header search while preserving nav/account/action. Mobile hides desktop groups and shows compact public menu plus direct Post an Ad action. The site header and main landmark remain shared; the page uses a bounded container and does not create a parallel seller shell.

## 7. Design tokens and component use
Forest 900 interior background; transparent forest capsule over homepage hero; lime 500 primary action; Plus Jakarta Sans; existing 44px minimum header control sizing, 12px control gaps, pill CTA. Retain the existing forest-green/lime/neutral relationship, Plus Jakarta Sans and reduced-motion rules from `ORINDLE_DESIGN_SYSTEM.md`.

## 8. Component inventory
Brand; semantic primary nav; GET search form targeting `/search`; Login link; PostAd link wrapped by `withReturnPath`; native `<details>/<summary>` mobile menu. Registration is reached through Post an Ad, not a separate header Register action.

## 9. Content and UX writing
Use “Categories”, “Login”, “Post an Ad”. Do not show a standalone Register header action. No dashboard/Overview, Analytics shortcut, notification badge, fake avatar or seller shortcuts until a real verified session is available. All status copy must describe current implementation and avoid implied persistence, success or legal commitments.

## 10. Primary/secondary/destructive actions
Logo → `/`; Categories → `/categories`; Search → `/search`; Login → `/login`; Post an Ad → `/register?next=%2Fpost-ad`. No standalone Register header action or sign-out control. No destructive or financial action is enabled in the current checkout.

## 11. Interaction states
Default public header; keyboard focus; active/hover links; mobile menu open/closed; reduced motion; auth unavailable. The authenticated state is explicitly unimplemented, not inferred from local/client state.

## 12. Responsive behavior
At 1440 and 1280 one-row header; 1024 and 768 compact tablet header with search omitted; at 390 and 360 keep brand, Post an Ad, menu; menu must fit viewport and avoid horizontal scroll. Apply at minimum the agreed six viewport sizes and intermediate widths; prevent overflow and clipped content.

## 13. Accessibility
Header landmark; nav labels; labeled search; native keyboard-operable disclosure; focus visible; 44px touch targets; no hover-only control; decorative icons hidden from AT. Target WCAG 2.2 AA in implementation, but no conformance claim is made without audit.

## 14. Trust, privacy and ethical conversion
No user name/avatar or logged-in state is invented. Post an Ad links to a registration page that discloses auth is not connected. `/admin` remains isolated and uses its own existing shell. No fake inventory, seller names, reviews, metrics, verification, unread counts or transaction outcomes.

## 15. Data and API dependencies
No session provider or auth service in current checkout; no role/account status. `safeReturnPath` is used for the local return path; auth callback still does not exchange a session. Any future operation requires verified server session, owner-scoped authorization, allowlisted DTOs and RLS/grant tests. Proposed contracts are not live endpoints.

## 16. SEO and metadata
Shared chrome is not a separate indexed page. Search routes to existing `/search`; no new canonical or structured data. Admin/auth metadata stays as before. No public structured data or sitemap entry. `noindex` is not an authorization boundary.

## 17. Acceptance criteria and test scenarios
- [ ] Signed-out navigation only is rendered while no verified session exists.
- [ ] Post an Ad link resolves to register with a safe `/post-ad` return path.
- [ ] `/admin` retains the admin shell and does not render this header.
- [ ] Mobile menu and search submit by keyboard.
- [ ] `/admin/**` remains separate and continues to render its existing staff shell.

## 18. Assumptions, unresolved dependencies and status
Verified signed-in header, profile dropdown and logout remain blocked until a real server session and account state service are connected; no client boolean is used. **Status:** frontend route shell exists; backend integration and browser/accessibility review are not verified.
