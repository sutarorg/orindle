# Post an Ad — Page Design Specification

## 1. Route and page archetype
- Route/slug: `/post-ad`
- Page title: Post an Ad
- Archetype: Four-stage listing composer; local interaction preview only; no seller workspace shell.
- Indexability: Private / `noindex,nofollow`.

## 2. Audience and job-to-be-done
Prospective ORINDLE seller preparing a classifieds advertisement. Primary job: understand the current safe state and reach the next valid action without implying access or data that has not been verified.

## 3. User intent and entry points
Public header Post an Ad → `/register?next=/post-ad`; direct route is also reachable because no server auth guard exists. The canonical path remains on the single ORINDLE domain.

## 4. Research evidence
| Reference URL | Publisher/date | Verification | General design principle | Applied design decision |
|---|---|---|---|---|
| [WCAG 2.2](https://www.w3.org/TR/WCAG22/) | W3C Recommendation (publication date listed in source) | Reference not fetched during this task | Accessibility requirements need testable criteria across desktop/mobile. | Use semantic controls, visible focus, labels, non-color status, keyboard operation and reduced-motion support; visual implementation is not conformance evidence. |
| [Forms Tutorial](https://www.w3.org/WAI/tutorials/forms/) | W3C WAI (date not stated here) | Reference not fetched during this task | Labels, instructions, logical grouping and meaningful validation support form completion. | Wizard uses visible labels and local validation; no service operation is claimed. |
| [Next.js authentication](https://nextjs.org/docs/app/guides/authentication) | Next.js living documentation | Reference not fetched during this task | Authentication, session management and authorization are separate concerns. | No verified auth exists in this checkout; keep seller data/writes unavailable and do not simulate a signed-in header. |
| [NN/g usability heuristics](https://www.nngroup.com/articles/ten-usability-heuristics/) | Nielsen Norman Group (publication metadata not checked) | Reference not fetched during this task | Status visibility, user control, error prevention and recovery are common usability principles. | Show unavailable vs empty distinctly; retain local wizard inputs while moving between steps. |
| [Google noindex guidance](https://developers.google.com/search/docs/crawling-indexing/block-indexing) | Google Search Central (living documentation) | Reference not fetched during this task | `noindex` is not an access control. | Keep account/wizard routes noindex and still treat authorization as absent. |

## 5. Information architecture and page hierarchy
One heading and service-unavailable notice; 4-step progress; stage 1 category thumbnail cards; stage 2 title/description/INR price and unavailable condition/attributes; stage 3 local photo preview/reorder/remove; stage 4 local state/city/PIN and factual unsaved preview; disabled Publish.

## 6. Layout composition
Single focused content card at max 940px; stepper horizontal desktop, compact Step N of 4 below 760px; grid category artwork; form groups; mobile single column. The site header and main landmark remain shared; the page uses a bounded container and does not create a parallel seller shell.

## 7. Design tokens and component use
Existing ORINDLE forest/lime/neutral tokens, Plus Jakarta Sans, 4px base spacing, 16–22px surfaces, subtle borders, no separate branding/sidebar. Retain the existing forest-green/lime/neutral relationship, Plus Jakarta Sans and reduced-motion rules from `ORINDLE_DESIGN_SYSTEM.md`.

## 8. Component inventory
`PostAdWizard`; canonical `categories` array; `next/image` for verified local category assets; labeled inputs; native file picker; object URLs only for browser-local preview; `<ol>` progress; disabled publish.

## 9. Content and UX writing
State plainly: nothing is sent or saved; file previews are local; no approved condition enum, subcategory taxonomy, state/city dataset, upload service or moderation/quota service exists. All status copy must describe current implementation and avoid implied persistence, success or legal commitments.

## 10. Primary/secondary/destructive actions
Select category; Continue/Back within local state; choose/reorder/remove local previews; no Save Draft, Upload, Publish or success outcome. Publish disabled with adjacent reason. No destructive or financial action is enabled in the current checkout.

## 11. Interaction states
No category selected; selected category; field validation; local photo previews; unsupported browser file types rejected from local preview; loading/saved/uploaded/published states do not exist; service unavailable notice persists.

## 12. Responsive behavior
Desktop four-step progress and 5-column category cards; tablet compact step count and 4-column categories; mobile 2-column image cards, stacked fields/actions, preview wraps; no overflow. Apply at minimum the agreed six viewport sizes and intermediate widths; prevent overflow and clipped content.

## 13. Accessibility
Semantic ordered step list, buttons with `aria-pressed`, labels and help, `role=alert` validation, descriptive remove/reorder names, focus-visible, PIN hint, empty alt for taxonomy art, reduced motion. Target WCAG 2.2 AA in implementation, but no conformance claim is made without audit.

## 14. Trust, privacy and ethical conversion
Taxonomy images are category illustrations, never listing photos. Local title/price/photos are not persisted. No condition values, location canonical IDs or server-side validation are invented. No fake inventory, seller names, reviews, metrics, verification, unread counts or transaction outcomes.

## 15. Data and API dependencies
Uses current category names/slugs/assets from `lib/marketplace.ts`; all referenced image files checked present. No subcategory/condition schema, location dataset, Supabase client, listing API, Storage bucket, quota transaction or auth session exists. INR input parses via bigint paise helper only for local preview. Any future operation requires verified server session, owner-scoped authorization, allowlisted DTOs and RLS/grant tests. Proposed contracts are not live endpoints.

## 16. SEO and metadata
`noindex,nofollow`; excluded from sitemap. No structured data or public listing URL until durable publish exists. No public structured data or sitemap entry. `noindex` is not an authorization boundary.

## 17. Acceptance criteria and test scenarios
- [ ] Route renders with shared public header and footer; no seller sidebar or dashboard toolbar.
- [ ] Page has one H1, correct noindex metadata, and is absent from public sitemap.
- [ ] Missing authentication/data integrations remain explicit; no records, zero metrics or successful mutations are fabricated.
- [ ] At keyboard-only use, every enabled control has a visible focus and meaningful accessible name.
- [ ] Verify responsive reflow at 1440×900, 1280×800, 1024×768, 768×1024, 390×844 and 360×800; no browser QA is claimed until run.
- [ ] Four steps operate locally and preserve entered state when using Back/Continue.
- [ ] Category tiles use the shared taxonomy slugs and actual configured thumbnail assets.
- [ ] Selected files are labeled as local-only, limited to five in this preview, and never represented as uploaded.
- [ ] Publish is disabled and no success state is shown.
- [ ] `/admin/**` remains separate and continues to render its existing staff shell.

## 18. Assumptions, unresolved dependencies and status
No server state exists. Local preview intentionally stops before publish; category-specific fields and canonical location inputs wait for approved data contracts. **Status:** frontend route shell exists; backend integration and browser/accessibility review are not verified.
