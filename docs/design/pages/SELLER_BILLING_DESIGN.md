# Billing History — Page Design Specification

## 1. Route and page archetype
- Route/slug: `/billing`
- Page title: Billing History
- Archetype: Focused private financial-history page.
- Indexability: Private / `noindex,nofollow`.

## 2. Audience and job-to-be-done
Authenticated user reviewing verified transactions/receipts. Primary job: understand the current safe state and reach the next valid action without implying access or data that has not been verified.

## 3. User intent and entry points
Future profile dropdown; checkout status link; legacy dashboard redirect. The canonical path remains on the single ORINDLE domain.

## 4. Research evidence
| Reference URL | Publisher/date | Verification | General design principle | Applied design decision |
|---|---|---|---|---|
| [WCAG 2.2](https://www.w3.org/TR/WCAG22/) | W3C Recommendation (publication date listed in source) | Reference not fetched during this task | Accessibility requirements need testable criteria across desktop/mobile. | Use semantic controls, visible focus, labels, non-color status, keyboard operation and reduced-motion support; visual implementation is not conformance evidence. |
| [Forms Tutorial](https://www.w3.org/WAI/tutorials/forms/) | W3C WAI (date not stated here) | Reference not fetched during this task | Labels, instructions, logical grouping and meaningful validation support form completion. | Wizard uses visible labels and local validation; no service operation is claimed. |
| [Next.js authentication](https://nextjs.org/docs/app/guides/authentication) | Next.js living documentation | Reference not fetched during this task | Authentication, session management and authorization are separate concerns. | No verified auth exists in this checkout; keep seller data/writes unavailable and do not simulate a signed-in header. |
| [NN/g usability heuristics](https://www.nngroup.com/articles/ten-usability-heuristics/) | Nielsen Norman Group (publication metadata not checked) | Reference not fetched during this task | Status visibility, user control, error prevention and recovery are common usability principles. | Show unavailable vs empty distinctly; retain local wizard inputs while moving between steps. |
| [Google noindex guidance](https://developers.google.com/search/docs/crawling-indexing/block-indexing) | Google Search Central (living documentation) | Reference not fetched during this task | `noindex` is not an access control. | Keep account/wizard routes noindex and still treat authorization as absent. |

## 5. Information architecture and page hierarchy
Header; page title/description; account-unavailable panel. No ledger rows.

## 6. Layout composition
One column; future bounded paginated ledger only after confirmed data source. The site header and main landmark remain shared; the page uses a bounded container and does not create a parallel seller shell.

## 7. Design tokens and component use
Neutral table/list, accurate INR formatting via bigint money helper at display boundary. Retain the existing forest-green/lime/neutral relationship, Plus Jakarta Sans and reduced-motion rules from `ORINDLE_DESIGN_SYSTEM.md`.

## 8. Component inventory
`AccountUnavailablePage`; no receipt or payment row.

## 9. Content and UX writing
Provider/ledger is not connected; absence of display does not mean no payment occurred. All status copy must describe current implementation and avoid implied persistence, success or legal commitments.

## 10. Primary/secondary/destructive actions
Safe sign-in and Help. No receipt download/refund button. No destructive or financial action is enabled in the current checkout.

## 11. Interaction states
Unavailable; no confirmed-empty ledger or payment result.

## 12. Responsive behavior
Single column; future records become labeled cards as necessary. Apply at minimum the agreed six viewport sizes and intermediate widths; prevent overflow and clipped content.

## 13. Accessibility
Clear labels and tabular money values; keyboard links; no icon-only receipt buttons. Target WCAG 2.2 AA in implementation, but no conformance claim is made without audit.

## 14. Trust, privacy and ethical conversion
No fabricated dates, references, payment methods, status or receipts. No fake inventory, seller names, reviews, metrics, verification, unread counts or transaction outcomes.

## 15. Data and API dependencies
No billing database, provider integration, user auth or ledger. Money utility exists but is not a ledger. Any future operation requires verified server session, owner-scoped authorization, allowlisted DTOs and RLS/grant tests. Proposed contracts are not live endpoints.

## 16. SEO and metadata
`noindex,nofollow`; no sitemap. No public structured data or sitemap entry. `noindex` is not an authorization boundary.

## 17. Acceptance criteria and test scenarios
- [ ] Route renders with shared public header and footer; no seller sidebar or dashboard toolbar.
- [ ] Page has one H1, correct noindex metadata, and is absent from public sitemap.
- [ ] Missing authentication/data integrations remain explicit; no records, zero metrics or successful mutations are fabricated.
- [ ] At keyboard-only use, every enabled control has a visible focus and meaningful accessible name.
- [ ] Verify responsive reflow at 1440×900, 1280×800, 1024×768, 768×1024, 390×844 and 360×800; no browser QA is claimed until run.
- [ ] No fictitious transaction data or receipt.
- [ ] Checkout return pages point here only as a place to check; they never assert payment.
- [ ] `/admin/**` remains separate and continues to render its existing staff shell.

## 18. Assumptions, unresolved dependencies and status
Receipts need owner-authorized access and short-lived links only if the future architecture approves. **Status:** frontend route shell exists; backend integration and browser/accessibility review are not verified.

## 19. Addendum (2026-12-22) — ledger live, no invoices yet
`/billing` now reads the real `payment_ledger` under RLS: date, description, amount/currency (paise integer, formatted at the boundary), state, and the provider **invoice id** column for Razorpay rows. Still no downloadable invoice/GST document (owner/accountant decision). No provider secrets or raw payloads appear on the page.
