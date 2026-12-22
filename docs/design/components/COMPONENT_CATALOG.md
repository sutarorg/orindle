# ORINDLE Public Component Catalog

The current public components use centralized design tokens in `app/globals.css`. Functional states remain honest when data/integrations are not connected.

| Component | Purpose / content | Variants and states | Responsive / accessibility |
|---|---|---|---|
| Brand / BrandMark | Original ORINDLE wordmark and geometric mark | Light/dark wordmark | Accessible home link name; mark decorative |
| SiteHeader | Shared marketplace brand, Categories/Browse Ads/search, public account entry and Post an Ad | Desktop navigation/search; compact public disclosure; signed-out state until a verified session exists | Preferred 44px targets; visible focus; no fake authenticated avatar/shortcuts; Post an Ad retains safe `/post-ad` return path |
| SiteFooter | Real public route groups, no app downloads | Desktop grouped columns; mobile grid | Landmarks; real links only |
| Button | Primary/secondary action | Lime primary; neutral outline; light; small; disabled | 44px minimum height except small compact contexts; visible focus; disabled actions annotated |
| SearchBox | Keyword + location GET search | Default / prefilled query and city | Form labels; select/input; Enter submits; 2-row mobile layout |
| CategoryGrid / Tile | Configured category discovery | Compact homepage / directory | 6/4/2 column responsive grid; visible category name is accessible link name |
| ListingEmpty | Honest no-inventory state | Compact / full | Does not render fake product cards; next useful route |
| SellerBanner | Seller plan intro with decorative phone illustration and concise benefit callouts | Main / summary variant | Dark forest surface; phone UI is illustrative only, contains no live listing; simplified/hidden on narrow layouts |
| ProcessSteps | Buyer/seller process explanation | Four numbered cards | Text conveys sequence; icons never carry sole meaning |
| PageIntro / Breadcrumbs | Route context and parent navigation | Deep-green intro; contextual crumbs | Semantic nav label, current location text |
| FilterForm | Search/category filter query | Category, condition, min/max, sort | Labelled native controls; query state in URL; mobile wraps |
| PlanCard / ComparisonTable | Exact Free/Premium plan details | Free/Premium; responsive table wrapper | Plan table has caption and scoped headers; no false checkout success |
| FAQAccordion | Search help answers | Native disclosure entries | Keyboard support via native `details/summary` |
| ContactForm | Contact fields and submission status | Idle/loading/error | Client fetch boundary; 503 error rendered, no success; labels/autocomplete/live region |
| ContentPanel / InfoCard | Meaningful content groups | Prose / information card | Not every paragraph is a card; flexible stacking |
| Notice / TrustNote | Context and safety disclosures | Lime-neutral notice, icon+copy | Text remains clear if icon/color unavailable |
| NotFound | Unknown route recovery | 404 | Go home and search links |

| AuthFrame | Focused brand + centered account form/state card, omitted public marketing chrome | Login/register/recovery/reset; state pages; info notice | Single-column responsive card; one H1; compact home exit; no full public nav |
| AuthForm | Email/password capture and local validation only | Login/register/forgot/reset; invalid, mismatch, reveal, unavailable | Associated labels, autocomplete, paste, native validity, retained values, polite status; no network submission |
| AuthLinks / AuthSimpleState | Safe cross-route exits and explanatory callback/error/verification state | Static state; safe reason enum | Semantic links, no echoed token/error values, no extra session route |

| AccountUnavailablePage | Focused seller/account route status with safe sign-in/help exits | Explicit unavailable, not empty | Shared marketplace chrome; no account details or mutation states |
| PostAdWizard | Four-stage category/details/local-photo-preview/location composer | Local-only values, validation and local preview; publish/upload unavailable | Shared taxonomy thumbnails; radio-like category buttons; labeled inputs; mobile step count; accessible photo reorder/remove names |
| Retired DashboardShell (historical) | Former seller `/dashboard/**` workspace | Removed; specs retained with superseded banners | Not used by current application. Do not confuse with AdminShell. |

| AdminShell | ORINDLE staff-workspace identity, grouped navigation, breadcrumbs, main slot and private footer | Wide rail / tablet-mobile disclosure; explicit access-unavailable marker | Named landmarks, skip link, `aria-current`, menu button with `aria-expanded`/`aria-controls`; not an auth boundary |
| AdminPage | Page-specific task hierarchy, private route title/summary and task grouping | Overview, directory/queue, record detail, settings/configuration, audit and health | One H1, fluid density, narrow-screen stacked content |
| AdminUnavailablePanel | Truthful unavailable/access boundary; says absence of integration is not an empty result | No session/API; no health probes; no confirmed data | Concise heading/body, non-color information icon, no fake zero/green status |
| AdminShortcutCard | Overview link to a real requested route | Text destination and task summary | Reflow 4/3/2 columns; full accessible link name and visible focus |
| AdminActionUnavailable | Explains a future operation but disables submission | Per-route placeholder action label with reason | Native disabled button plus adjacent explanatory text; no action handler, network request or fake result |
| Admin contracts and page registry | Proposed typed DTO/result/capability and route display metadata | Ready/empty/unavailable/forbidden/partial and action result union types | Types only; explicitly not deployed API or authorization; server must enforce all access |

## Admin cross-component safeguards
- Do not render operational metrics, record rows, identities, messages, audit events, service probes or successful actions without verified authorized service data.
- Distinguish unavailable, forbidden, unauthenticated, not-configured, error, stale, partial and confirmed empty.
- Hidden client navigation is not authorization; noindex is not authorization. No admin route or API is protected by this Stage 4 preview.
- No payment secrets, credentials, tokens or unnecessary personal data. Pricing contract stays Free ₹0, Premium ₹499/month, no sale commission, Premium only after verified payment.
- Future tables/actions require accessible labels, server-side capability enforcement, safe DTOs, reasons/confirmation, optimistic concurrency, idempotency where appropriate and audit outcomes.

## Prompt 5 additions — legal and system states

| Component | Role | Truth/safety constraint | Spec/source |
|---|---|---|---|
| `PolicyPage` | Shared policy-content layout for seven legal/policy routes | Renders product-grounded user-facing summaries; routes remain noindex pending owner verification and qualified legal review. | `components/legal/policy-page.tsx`; `lib/policies.ts`; `LEGAL_PUBLICATION_BLOCKERS.md` |
| `LegalUnavailablePage` | Retained historical status component | No longer used by current policy routes; preserved for reference. | `components/legal/legal-unavailable-page.tsx` |
| `SystemStatePage` | Reusable safe recovery/status surface for unavailable/unknown states | Static copy only; does not query or mutate authentication, payment, email, listing, rate-limit or service health. | `components/system-state-page.tsx`; relevant per-page 18-part specs |
| `app/error.tsx` / `app/global-error.tsx` | Route/root recovery boundary | Avoid raw exception/token detail; retry is explicit; no transaction or mutation success implied. | `ERROR_*` / `GLOBAL_ERROR_DESIGN.md` |
| Policy related-links rail | Links current policy summaries and help destinations | Contact note states current endpoint failure; no grievance receipt is implied. | `PolicyPage` |

These are frontend components only. No policy CMS, auth, email provider, payment provider, operational health API or grievance intake is connected.
