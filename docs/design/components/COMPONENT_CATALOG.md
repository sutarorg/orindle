# ORINDLE Public Component Catalog

The current public components use centralized design tokens in `app/globals.css`. Functional states remain honest when data/integrations are not connected.

| Component | Purpose / content | Variants and states | Responsive / accessibility |
|---|---|---|---|
| Brand / BrandMark | Original ORINDLE wordmark and geometric mark | Light/dark wordmark | Accessible home link name; mark decorative |
| SiteHeader | Brand, compact navigation, account entry, sell action | Desktop nav; compact disclosure; integration-pending disabled actions | Native `details/summary` mobile nav, keyboard, names; no Help header link |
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

| DashboardShell | Private-intent workspace shell with forest navigation, account topbar, preview marker and public-marketplace exit | Wide persistent sidebar; ≤820px keyboard-operated drawer; active route state | `aria-current=page`, named landmarks, expanded state, visible focus; preview label explicitly disclaims auth/session |
| DashboardPage | Consistent operational title, description and optional action | Overview, list, form and state pages | One page H1, responsive title/action stack |
| DashboardUnavailable | Honest missing integration/data state, with useful next route when appropriate | Service unavailable (not empty); safe lookup unavailable; no-record state only when confirmed by a future API | Clear text/icon, never numeric zero; descriptive linked recovery |
| Dashboard listing composer | Labeled frontend-only listing field preview | New form; edit unavailable | Values are transient in-page; save and upload disabled, no POST or file transfer |
| Dashboard plan summary | Contract-backed plan terms and billing disclosure | Free ₹0, Premium ₹499/month | Exact caps/benefits; checkout/activation/cancel unavailable; policy dependency visible |
| Deactivation notice | Sensitive account lifecycle state in settings | Disabled preview; future separately confirmed request flow | No route or mutation; future action needs identity, consequences, confirmation, safe status and recovery policy |

## Cross-component standards
- Motion uses the system transition scale and respects `prefers-reduced-motion`.
- Color is not the sole state cue. Use text and semantics.
- Icon-only controls must have an accessible name. Current public screens favor text-labelled links/actions.
- No fabricated listings, listing metrics, sellers, guide authors, user counts or reviews are included.
- Future listings must use the listing contract and stable image dimensions; current empty states avoid layout placeholders that could be mistaken for content.

## Stage 4 — Admin operations frontend primitives

| Component | Purpose / content | Variants and states | Responsive / accessibility |
|---|---|---|---|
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
| `LegalUnavailablePage` | Shared status layout for seven legal/policy routes | Shows no placeholder clauses; makes no identity, jurisdiction, data-processing, cookie, refund, moderation or grievance claims; noindex until approved. | `components/legal/legal-unavailable-page.tsx`; `LEGAL_PUBLICATION_BLOCKERS.md` |
| `SystemStatePage` | Reusable safe recovery/status surface for unavailable/unknown states | Static copy only; does not query or mutate authentication, payment, email, listing, rate-limit or service health. | `components/system-state-page.tsx`; relevant per-page 18-part specs |
| `app/error.tsx` / `app/global-error.tsx` | Route/root recovery boundary | Avoid raw exception/token detail; retry is explicit; no transaction or mutation success implied. | `ERROR_*` / `GLOBAL_ERROR_DESIGN.md` |
| Legal related-links rail | Links available policy and help destinations | Links do not imply documents are adopted; contact note states current endpoint failure. | `LegalUnavailablePage` |

These are frontend components only. No policy CMS, auth, email provider, payment provider, operational health API or grievance intake is connected.
