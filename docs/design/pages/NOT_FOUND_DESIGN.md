# Not found — System Page Design Specification

## 1. Route and page archetype
- **Route/slug:** Next.js `not-found.tsx` system view for unknown paths (not a public route family).
- **Page title:** Page not found
- **Archetype:** Error recovery / route fallback
- **Indexability:** `noindex`; return the framework's not-found status.

## 2. Audience and job-to-be-done
A visitor following an outdated, mistyped, or unavailable URL needs to understand that the page could not be found and recover without losing orientation.

## 3. User intent and entry points
May be reached from any invalid internal or external URL. Offer a clear route to the homepage, categories, or search; do not pretend to know the intended destination.

## 4. Research evidence
| Source URL | Publisher/date | Accessed | Relevant finding | Applied design decision |
|---|---|---|---|---|
| [10 Usability Heuristics](https://www.nngroup.com/articles/ten-usability-heuristics/) | Nielsen Norman Group; reviewed 30 Jan 2024 | 20 Dec 2026 | Error prevention and recovery are general interaction principles. | State the issue plainly and provide a small set of useful, real recovery routes. |
| [WCAG 2.2](https://www.w3.org/TR/WCAG22/) | W3C Recommendation, 12 Dec 2024 | 20 Dec 2026 | Web content must remain operable and perceivable. | Use a descriptive heading, keyboard-accessible links and visible focus. |

## 5. Information architecture and page hierarchy
Shared header; concise not-found heading and sentence; primary home link; secondary category and search links; shared footer. Avoid decorative dead ends.

## 6. Layout composition
Desktop: centered, constrained recovery panel on a neutral background. Tablet: retain the same order with comfortable gutters. Mobile: stack copy and full-width actions; keep links visible without horizontal scrolling.

## 7. Design tokens and component use
Use the shared Plus Jakarta Sans type, forest/lime/neutral palette, 4px spacing base, 16–24px surfaces, fine border, restrained shadow and reduced-motion behavior. Reuse SiteHeader, page container and SiteFooter.

## 8. Component inventory
- Shared shell: SiteHeader, skip link, SiteFooter.
- Page content: `NotFoundPage`, recovery links.
- Feedback: static error/recovery message; no simulated loading or success state.

## 9. Content and UX writing
Use “Page not found” and a short explanation that the address may be incorrect or the page may have moved. Avoid blaming the visitor or claiming the page was deleted.

## 10. Primary/secondary/destructive actions
- Primary: “Go to homepage” → `/`.
- Secondary: “Browse categories” → `/categories`; “Search listings” → `/search`.
- No destructive actions or sign-in requirement.

## 11. Interaction states
Links have default, hover, active and visible keyboard-focus states. No asynchronous data is required. If a destination fails independently, normal route-level recovery applies.

## 12. Responsive behavior
Maintain reading order at desktop, tablet, mobile and compact widths. Actions may stack below 680px and meet preferred 44px target height. No sticky overlays or horizontal overflow.

## 13. Accessibility
Use one H1, semantic landmarks and descriptive link text. Keep keyboard order logical, focus visible, contrast compliant and motion reduced when requested. Do not autofocus or announce a false success.

## 14. Trust, privacy and ethical conversion
Do not imply a route exists, expose the requested path in public copy, suggest inventory, or coerce account creation. Offer only working destinations.

## 15. Data and API dependencies
No API or user data is needed. The not-found view is a static server-rendered system response.

## 16. SEO and metadata
Do not index or canonicalize an unknown path. Emit no structured data. Preserve the 404 status and provide links to canonical public destinations.

## 17. Acceptance criteria and test scenarios
1. Invalid paths render the not-found view with an actual 404 response.
2. Home, category and search recovery links resolve to implemented public routes.
3. The page has one H1, visible focus and no horizontal overflow at mobile widths.
4. No fabricated content, inventory, or success state appears.

## 18. Assumptions, unresolved dependencies and status
Known: `app/not-found.tsx` supplies the fallback and the public routes are defined in `ROUTE_INVENTORY.md`. Assumption: Next.js preserves an HTTP 404 for unmatched paths. Status: frontend recovery is implemented; route-level verification remains part of the current build/smoke-test pass.

## Prompt 5 extension — recovery routes
- The 404 continues to describe only an unknown route; do not conflate it with a confirmed removed listing, unauthorized access, expired session, maintenance event or payment/email result.
- New static states are specified individually in `UNAUTHORIZED_DESIGN.md`, `SESSION_EXPIRED_DESIGN.md`, `MAINTENANCE_DESIGN.md`, `LISTING_UNAVAILABLE_DESIGN.md`, `RATE_LIMITED_DESIGN.md`, checkout/email specs and `GLOBAL_ERROR_DESIGN.md`.
- These pages are noindex and do not read backend lifecycle state. Not-found/browser QA remains outstanding.
