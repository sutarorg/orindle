# Homepage — Page Design Specification

## 1. Route and page archetype
- **Route/slug:** `/`
- **Page title:** Homepage
- **Archetype:** Marketplace discovery / landing
- **Indexability:** public; index only when meaningful and truthful.

## 2. Audience and job-to-be-done
**Audience:** A first-time or returning visitor in India.\
**Primary job:** Find a relevant nearby item or understand how to start selling, without requiring account creation.

## 3. User intent and entry points
Users may arrive from the public navigation, homepage, search/category links, an external deep link, or a return visit. Keep the current route/context legible; provide a safe path to the next action and a route back to a useful parent page. Find something nearby; Browse categories; Compare plans; disabled Post an ad until seller auth/tools exist.

## 4. Research evidence
| Source URL | Publisher/date | Accessed | Relevant finding | Applied design decision |
|---|---|---|---|---|
| [10 Usability Heuristics](https://www.nngroup.com/articles/ten-usability-heuristics/) | Nielsen Norman Group; Jakob Nielsen, 24 Apr 1994, last reviewed 30 Jan 2024 | 20 Dec 2026 | Visibility, user control, consistency and recovery are broad interaction principles. | Keep action/status clear, use familiar language, and provide clear recovery. |
| [WCAG 2.2](https://www.w3.org/TR/WCAG22/) | W3C Recommendation, 12 Dec 2024 | 20 Dec 2026 | Testable accessibility criteria cover web content across devices. | Keyboard, labels, focus, target size and semantics are acceptance requirements. |
| [App Router](https://nextjs.org/docs/app) and [Metadata](https://nextjs.org/docs/app/getting-started/metadata-and-og-images) | Next.js documentation; App Router last updated 30 Jul 2025 | 20 Dec 2026 | App Router is filesystem-based; static `metadata` and dynamic `generateMetadata` are supported in Server Components. | Use server-rendered pages and specific title/description; choose indexability from real content. |
| [Homepage Design: 5 Fundamental Principles](https://www.nngroup.com/articles/homepage-design-principles/) | Nielsen Norman Group; 15 Mar 2024 | 20 Dec 2026 | State the site purpose and give top tasks a clear starting point; scan-friendly content is preferable. | Put search/buy and seller entry points in the first hero area; use real data only, with honest empty recommendations. |
| [Search: Visible and Simple](https://www.nngroup.com/articles/search-visible-and-simple/) | Nielsen Norman Group; 12 May 2001 | 20 Dec 2026 | A visible type-in box at the homepage supports task discovery. | The hero includes an actual keyword field and submit button, with location defaulting to All India. |
| [Pagination, incremental page loading, and their impact on Google Search](https://developers.google.com/search/docs/specialty/ecommerce/pagination-and-incremental-page-loading) | Google Search Central | 20 Dec 2026 | Crawlable links/URLs aid discovery; filter/sort variants should not create uncontrolled indexable sets. | Use conservative indexing and explicit links where relevant. |


**Scope-specific synthesis (derived from the supplied product contract and this stage’s requirements, not a separate external research claim):** General heuristic, accessibility, search/filter, metadata; see research index. Search input is grouped and submits through GET; transparent hero and category imagery are illustrative taxonomy/product artwork, never represented as inventory.

## 5. Information architecture and page hierarchy
Search-first hero with keyword and location; verified taxonomy; truthful recently-added empty state; seller plan comparison with Free ₹0 and Premium ₹499/month plus active-listing/photo limits; short process; safety cue; full navigation footer.

## 6. Layout composition
- **Desktop (≥1024px):** Reference-inspired dark forest hero with inset rounded navigation, search copy at left and zoomed transparent-background product collage at right; neutral category/search sections, image-led category circles, a forest-green four-step process band and clear seller-plan comparison. Keep the transparent product artwork large and closely framed on desktop/tablet; keep hero top/bottom padding compact, and hide the artwork entirely on mobile so the search task stays compact and uncluttered.
- **Tablet (768–1023px):** preserve the primary content order, reduce columns only where cards remain legible, and move secondary controls above results.
- **Mobile (<768px):** stack in task order; keep primary action near its context; use 18px page gutters and no horizontal overflow. Maximum global content width is 1240px.

## 7. Design tokens and component use
Use `docs/design/ORINDLE_DESIGN_SYSTEM.md`: forest 950–800, lime 500/600 only for the key action, white/neutral 50–200 surfaces, text 900/700/600/500 hierarchy; Plus Jakarta Sans primary (self-hosted), Inter/system fallback; 4px base; 8/12/16/20/24/28–32px radii; fine border, restrained shadow; 160–220ms transitions with reduced-motion support. No one-off tokens without rationale.

## 8. Component inventory
- **Shared shell:** SiteHeader, BrandMark, skip link, SiteFooter, page container.
- **Page components:** SiteHeader, SearchBox, HeroArtwork, CategoryGrid, SellerBanner (with non-interactive illustrative phone UI), ListingEmpty, ProcessSteps, TrustNote/SafetyNote, SiteFooter.
- **Feedback:** EmptyState, InlineNotice, skeleton geometry and safe error/retry treatment as data integration is added.

## 9. Content and UX writing
Use concise, plain-language labels and factual descriptions. General heuristic, accessibility, search/filter, metadata; see research index. Search input is grouped and submits through GET; transparent hero and category imagery are illustrative taxonomy/product artwork, never represented as inventory. Do not invent inventory, users, counts, reviews, seller verification, availability, response guarantees, urgency or outcomes. Clearly attribute seller-submitted claims and distinguish product configuration from live user-generated content.

## 10. Primary/secondary/destructive actions
- **Primary:** Find something nearby; Browse categories; Compare plans; disabled Post an ad until seller auth/tools exist.
- **Secondary:** navigate to a real related route, clear filters, or inspect explanatory content.
- **Destructive:** none in the current public UI; any future remove/report action must explain scope and confirm irreversible changes when appropriate.
- **Authorization:** public browsing remains open; save/contact/post flows must respect authentication and seller privacy when integrated.

## 11. Interaction states
- **Default / hover / active / focus:** interactive links and buttons retain consistent component styling; visible 3px focus outline.
- **Disabled:** explain why the feature is unavailable; never imply completion.
- **Loading:** preserve final geometry with matching skeletons and announce meaningful progress.
- **Success:** only show after the server confirms the required result.
- **Error:** plain-language reason, retain entered context, provide safe retry/recovery.
- **Empty / partial-data:** state what is absent and offer the next useful real route; never seed demo content.
- **Permission denied:** explain sign-in or access requirement without leaking private data.
- **Page-specific states:** Default; city unset/selected; real inventory empty/partial/loading/error; auth is not connected; search URL carries q and city.

## 12. Responsive behavior
Test fluid widths at 1440×900, 1280×800, 1024×768, 768×1024, 390×844 and 360×800, plus intermediate widths. At ≥1024 use page-specific columns; at 768–1023 stack/condense secondary controls; below 680 stack controls, use full-width input/action rows, and remove sticky overlays that could obscure focus. Tables scroll within an explicitly labelled region rather than forcing page overflow.

## 13. Accessibility
Target WCAG 2.2 AA: semantic `header/nav/main/footer`, one descriptive H1, ordered headings, keyboard-operable controls, 2px/visible high-contrast focus, associated labels and errors, accessible names for icon buttons, text/icon status (not color alone), 44px preferred interactive targets, reduced motion, meaningful image alt text and empty alt for decorative art. Announce dynamic result/status changes without moving focus unexpectedly.

## 14. Trust, privacy and ethical conversion
No fake inventory; no account gate to browse; plan pricing stays exact and claims stay bounded. Collect only necessary data; do not show private contact data where seller settings disable it. Browsing/contact are free; no completed-sale commission. No escrow, delivery, payment protection or transaction guarantee is implied.

## 15. Data and API dependencies
- **Confirmed product fields/rules:** listing title, description, category/subcategory, asking price/price type, condition, city/locality, up to five images, seller information and lifecycle status; free plan ₹0/10 active listings; Premium ₹499/month/30 active listings; no sale commission.
- **Current frontend:** no Supabase client, listing service, auth provider, payment provider or CMS is configured; displays a factual empty/unavailable state.
- **Proposed integration boundary:** read-only, server-side public query with explicit field projection, status=active, pagination and filter allowlist. This is proposed, not a confirmed endpoint.
- **Permissions:** public fields only; enforce privacy/visibility and RLS on the server/database. Never expose service-role credentials.
- **Page-specific dependencies:** Known: no listing feed/auth yet; product contract confirms user journey and pricing. Proposed: query endpoint, curated taxonomy and real published guides.

## 16. SEO and metadata
- Use a unique concise title/description aligned with the visible H1; canonical on stable public content only.
- **Indexing:** public; index only when meaningful and truthful. Query/filter URLs, private/saved pages, unknown profiles/listings and empty local landing pages must not be indexed as valuable pages.
- No listing/product structured data until real listing fields and status eligibility are confirmed; never emit fake offers/availability.
- Use breadcrumbs and internal links where they help navigation. Sitemap includes only meaningful static public routes; dynamic pages await quality/data review.

## 17. Acceptance criteria and test scenarios
1. Server rendering returns the primary heading and meaningful content without client-side data fabrication.
2. Every link targets a real route in this stage or is explicitly disabled with a reason.
3. Empty, loading, error and permission states are truthful; zero counts are never inferred.
4. Keyboard-only traversal reaches all controls in a logical order; focus is visible and not obscured.
5. At each target viewport there is no horizontal page overflow, overlap, clipping or unreadable control.
6. Page-specific check: Default; city unset/selected; real inventory empty/partial/loading/error; auth is not connected; search URL carries q and city.
7. Metadata/indexability agrees with current content and privacy policy; no fictitious structured data.

## 18. Assumptions, unresolved dependencies and status
- **Known:** Known: no listing feed/auth yet; product contract confirms user journey and pricing. Proposed: query endpoint, curated taxonomy and real published guides.
- **Assumptions:** the supplied ORINDLE design skill is the visual source of truth; responsive rules are implemented from the system tokens.
- **Open dependencies:** live taxonomy/listing APIs, authentication, user privacy settings, CMS content and production SEO policy as applicable.
- **Status:** public frontend scaffold implemented with honest empty/unavailable states; data-backed behavior remains blocked on Prompt 6 integrations. Visual QA and browser accessibility audit must be performed after running the app; no claim of launch readiness.
