# Edit listing — Page Design Specification

## 1. Route and page archetype
- Route/slug: `/my-listings/[id]/edit`
- Page title: Edit listing
- Archetype: Focused owner-scoped editing task; currently an unavailable boundary.
- Indexability: Private / `noindex,nofollow`.

## 2. Audience and job-to-be-done
Seller editing a listing they own. Primary job: understand the current safe state and reach the next valid action without implying access or data that has not been verified.

## 3. User intent and entry points
My Listings action after authentication/data services exist; legacy `/dashboard/listings/:id/edit` redirect preserves `:id`. The canonical path remains on the single ORINDLE domain.

## 4. Research evidence
| Reference URL | Publisher/date | Verification | General design principle | Applied design decision |
|---|---|---|---|---|
| [WCAG 2.2](https://www.w3.org/TR/WCAG22/) | W3C Recommendation (publication date listed in source) | Reference not fetched during this task | Accessibility requirements need testable criteria across desktop/mobile. | Use semantic controls, visible focus, labels, non-color status, keyboard operation and reduced-motion support; visual implementation is not conformance evidence. |
| [Forms Tutorial](https://www.w3.org/WAI/tutorials/forms/) | W3C WAI (date not stated here) | Reference not fetched during this task | Labels, instructions, logical grouping and meaningful validation support form completion. | Wizard uses visible labels and local validation; no service operation is claimed. |
| [Next.js authentication](https://nextjs.org/docs/app/guides/authentication) | Next.js living documentation | Reference not fetched during this task | Authentication, session management and authorization are separate concerns. | No verified auth exists in this checkout; keep seller data/writes unavailable and do not simulate a signed-in header. |
| [NN/g usability heuristics](https://www.nngroup.com/articles/ten-usability-heuristics/) | Nielsen Norman Group (publication metadata not checked) | Reference not fetched during this task | Status visibility, user control, error prevention and recovery are common usability principles. | Show unavailable vs empty distinctly; retain local wizard inputs while moving between steps. |
| [Google noindex guidance](https://developers.google.com/search/docs/crawling-indexing/block-indexing) | Google Search Central (living documentation) | Reference not fetched during this task | `noindex` is not an access control. | Keep account/wizard routes noindex and still treat authorization as absent. |

## 5. Information architecture and page hierarchy
Header; generic Edit listing heading; unavailable explanation; sign-in/help. Never render or echo listing ID details until ownership is verified.

## 6. Layout composition
Single-column panel; no side rail. The site header and main landmark remain shared; the page uses a bounded container and does not create a parallel seller shell.

## 7. Design tokens and component use
Same marketplace page intro, typography, panel and focused action treatment. Retain the existing forest-green/lime/neutral relationship, Plus Jakarta Sans and reduced-motion rules from `ORINDLE_DESIGN_SYSTEM.md`.

## 8. Component inventory
`AccountUnavailablePage`; no edit form.

## 9. Content and UX writing
Ownership and listing data cannot be verified; no changes were made. All status copy must describe current implementation and avoid implied persistence, success or legal commitments.

## 10. Primary/secondary/destructive actions
Sign in safe return to `/my-listings`; help. No save/cancel form because no service. No destructive or financial action is enabled in the current checkout.

## 11. Interaction states
Unavailable only; no successful read, update, not-found, conflict or validation assertion.

## 12. Responsive behavior
Single column, simple links on mobile. Apply at minimum the agreed six viewport sizes and intermediate widths; prevent overflow and clipped content.

## 13. Accessibility
Semantic heading and links; no interactive fake fields; visible focus. Target WCAG 2.2 AA in implementation, but no conformance claim is made without audit.

## 14. Trust, privacy and ethical conversion
Does not expose cross-owner existence, listing title, status or private attributes. No fake inventory, seller names, reviews, metrics, verification, unread counts or transaction outcomes.

## 15. Data and API dependencies
No listing schema, update API, owner check or RLS in checkout. Route param is intentionally ignored. Any future operation requires verified server session, owner-scoped authorization, allowlisted DTOs and RLS/grant tests. Proposed contracts are not live endpoints.

## 16. SEO and metadata
`noindex,nofollow`, not in sitemap. No public structured data or sitemap entry. `noindex` is not an authorization boundary.

## 17. Acceptance criteria and test scenarios
- [ ] Route renders with shared public header and footer; no seller sidebar or dashboard toolbar.
- [ ] Page has one H1, correct noindex metadata, and is absent from public sitemap.
- [ ] Missing authentication/data integrations remain explicit; no records, zero metrics or successful mutations are fabricated.
- [ ] At keyboard-only use, every enabled control has a visible focus and meaningful accessible name.
- [ ] Verify responsive reflow at 1440×900, 1280×800, 1024×768, 768×1024, 390×844 and 360×800; no browser QA is claimed until run.
- [ ] Dynamic URL resolves without rendering the supplied ID or private record.
- [ ] Legacy redirect preserves the dynamic ID in the edit path.
- [ ] `/admin/**` remains separate and continues to render its existing staff shell.

## 18. Assumptions, unresolved dependencies and status
Only an owner-scoped server DAL and current state machine can enable editing. **Status:** frontend route shell exists; backend integration and browser/accessibility review are not verified.
