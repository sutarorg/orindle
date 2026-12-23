# Subscription — Page Design Specification

## 1. Route and page archetype
- Route/slug: `/subscription`
- Page title: Subscription
- Archetype: Focused plan information and account billing status.
- Indexability: Private / `noindex,nofollow`.

## 2. Audience and job-to-be-done
Seller reviewing Free/Premium terms and their current verified entitlement. Primary job: understand the current safe state and reach the next valid action without implying access or data that has not been verified.

## 3. User intent and entry points
Future profile dropdown; legacy redirect. The canonical path remains on the single ORINDLE domain.

## 4. Research evidence
| Reference URL | Publisher/date | Verification | General design principle | Applied design decision |
|---|---|---|---|---|
| [WCAG 2.2](https://www.w3.org/TR/WCAG22/) | W3C Recommendation (publication date listed in source) | Reference not fetched during this task | Accessibility requirements need testable criteria across desktop/mobile. | Use semantic controls, visible focus, labels, non-color status, keyboard operation and reduced-motion support; visual implementation is not conformance evidence. |
| [Forms Tutorial](https://www.w3.org/WAI/tutorials/forms/) | W3C WAI (date not stated here) | Reference not fetched during this task | Labels, instructions, logical grouping and meaningful validation support form completion. | Wizard uses visible labels and local validation; no service operation is claimed. |
| [Next.js authentication](https://nextjs.org/docs/app/guides/authentication) | Next.js living documentation | Reference not fetched during this task | Authentication, session management and authorization are separate concerns. | No verified auth exists in this checkout; keep seller data/writes unavailable and do not simulate a signed-in header. |
| [NN/g usability heuristics](https://www.nngroup.com/articles/ten-usability-heuristics/) | Nielsen Norman Group (publication metadata not checked) | Reference not fetched during this task | Status visibility, user control, error prevention and recovery are common usability principles. | Show unavailable vs empty distinctly; retain local wizard inputs while moving between steps. |
| [Google noindex guidance](https://developers.google.com/search/docs/crawling-indexing/block-indexing) | Google Search Central (living documentation) | Reference not fetched during this task | `noindex` is not an access control. | Keep account/wizard routes noindex and still treat authorization as absent. |

## 5. Information architecture and page hierarchy
Header; H1; truthful management-unavailable notice; existing Free/Premium terms from shared pricing config; full plan details link; auth note.

## 6. Layout composition
One message followed by two plan cards in a responsive two-column layout. The site header and main landmark remain shared; the page uses a bounded container and does not create a parallel seller shell.

## 7. Design tokens and component use
Existing plan card/price components; no fake premium badge or checkout emphasis. Retain the existing forest-green/lime/neutral relationship, Plus Jakarta Sans and reduced-motion rules from `ORINDLE_DESIGN_SYSTEM.md`.

## 8. Component inventory
`pricing` from `lib/marketplace.ts`, plan cards and explicit unavailable notice.

## 9. Content and UX writing
Free ₹0 and Premium ₹499/month terms; no current plan/payment status available. All status copy must describe current implementation and avoid implied persistence, success or legal commitments.

## 10. Primary/secondary/destructive actions
Link to `/pricing` and safe sign-in; no Upgrade/Cancel/checkout action. No destructive or financial action is enabled in the current checkout.

## 11. Interaction states
Plan contract is static; subscription status is unavailable. No payment success, mandate or renewal claim.

## 12. Responsive behavior
Two cards desktop, stacked mobile. Apply at minimum the agreed six viewport sizes and intermediate widths; prevent overflow and clipped content.

## 13. Accessibility
Plan lists semantically grouped, heading order, notice as status, focus on links. Target WCAG 2.2 AA in implementation, but no conformance claim is made without audit.

## 14. Trust, privacy and ethical conversion
No dark patterns or false current tier; no renewal/refund/tax terms invented. No fake inventory, seller names, reviews, metrics, verification, unread counts or transaction outcomes.

## 15. Data and API dependencies
No provider, subscription ledger, webhooks or auth. Uses only published product configuration. Any future operation requires verified server session, owner-scoped authorization, allowlisted DTOs and RLS/grant tests. Proposed contracts are not live endpoints.

## 16. SEO and metadata
`noindex,nofollow`; not sitemap. No public structured data or sitemap entry. `noindex` is not an authorization boundary.

## 17. Acceptance criteria and test scenarios
- [ ] Route renders with shared public header and footer; no seller sidebar or dashboard toolbar.
- [ ] Page has one H1, correct noindex metadata, and is absent from public sitemap.
- [ ] Missing authentication/data integrations remain explicit; no records, zero metrics or successful mutations are fabricated.
- [ ] At keyboard-only use, every enabled control has a visible focus and meaningful accessible name.
- [ ] Verify responsive reflow at 1440×900, 1280×800, 1024×768, 768×1024, 390×844 and 360×800; no browser QA is claimed until run.
- [ ] Exact terms and values come from the shared product constants.
- [ ] Account entitlement is expressly unavailable and no checkout is enabled.
- [ ] `/admin/**` remains separate and continues to render its existing staff shell.

## 18. Assumptions, unresolved dependencies and status
Provider eligibility, cancellation, renewal, refund, tax, mandate and grace rules remain unresolved. **Status:** frontend route shell exists; backend integration and browser/accessibility review are not verified.

## 19. Addendum (2026-12-22) — Razorpay checkout states
Server-backed now: `/subscription` renders from `my_plan` + `my_subscription` behind `paymentsGate()`. States: **gate closed** ("Premium checkout is not open." — current production-default until written approval), **Start Premium** (Subscription Checkout via nonce-loaded checkout.js; server creates the attempt with an idempotency key), **Checkout in progress / resume**, **awaiting first charge** (mandate authenticated; never shown as active), **Premium active** with paid-through date and Cancel (at period end only), **cancelled, not renewing**. Amounts are server-set (49,900 paise INR); the browser never states success — verification is `payment_id|subscription_id` HMAC plus webhook truth. Spec sections above about "no checkout" are superseded by this addendum; provider UI rendering needs a Razorpay Test Mode account (staging gate).
