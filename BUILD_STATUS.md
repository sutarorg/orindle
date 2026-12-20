# ORINDLE Build Status — Stage 1: Public Website Frontend

Date: 2026-12-20 (UTC)

## Summary
Stage 1 public-route foundation implemented in a previously empty repository. It is a frontend-only scaffold, **not end-to-end marketplace or launch-ready**. No fake listings/data have been created. Every inventory-dependent route has an honest empty/unavailable state.

## Complete in this stage
- [x] Next.js App Router + TypeScript + Tailwind CSS configuration and shared public layout.
- [x] Responsive homepage restyled toward the uploaded Orindal reference: inset pill navigation over a forest hero, matching Plus Jakarta Sans typography, enlarged search-led hero collage with true alpha transparency, image-led category circles, forest-green process band, and a clearer seller-plan comparison card.
- [x] Shared interior-page visual refinements: consistent forest hero headers with decorative rings, high-contrast breadcrumbs, elevated content cards, plan cards, and form/FAQ focus and hover feedback.
- [x] Search and category-detail listing workspace refined: desktop filter card on the left, results and sorting on the right; tablet/mobile stack the filters above results; category/condition/price controls preserve GET context and the inventory-empty state remains truthful.
- [x] Homepage hero collage replaced with the user's close-packed scooter/car/home/electronics image at `public/marketplace-hero-v2.webp` (optimized WebP with genuine alpha). The unique path bypasses stale optimizer/browser caches; the checkerboard source and previous hero were removed. Artwork remains enlarged on desktop/tablet and hidden on mobile; homepage hero top/bottom spacing is tightened across breakpoints.
- [x] Ten generated category images integrated as compressed WebP taxonomy artwork (illustrative, never listings).
- [x] A second batch of ten compressed WebP category-art candidates is stored in `public/categories/extended/`; they are intentionally not wired into the starter taxonomy pending operator taxonomy review.
- [x] 17 public route-family design documents plus a not-found system-page specification (18 documents total), each using the 18-section template.
- [x] Categories index/detail, search, listing/seller unavailable states, pricing, how-it-works, guides index/detail, about, help, safety, contact boundary, saved, city and city/category routes.
- [x] Design system, skill source copy, research index, page manifest, template and component catalog.
- [x] SEO metadata patterns, conservative robots/sitemap, responsive CSS, reduced motion, skip link, keyboard focus treatment.
- [x] Contact POST boundary intentionally returns 503; form presents failure and does not report success.
- [x] MEMORY.md, DECISIONS.md and ROUTE_INVENTORY.md.

## Blocked / deferred dependencies
- [ ] Supabase project, Auth, RLS, Storage, live taxonomy/listing APIs and actual listing inventory.
- [ ] Seller posting/management workflows and authorization; account navigation remains disabled.
- [ ] Save/enquiry/report/contact call/WhatsApp tracking and privacy settings.
- [ ] CMS or published guides/help content source.
- [ ] Contact submission persistence, Resend delivery to `tejassutar.business@gmail.com`, idempotency, retries and delivery audit.
- [ ] Payment provider eligibility and written approval for exact marketplace model; renewal, cancellation, refunds, tax and grace rules. No payment provider enabled.
- [ ] Final legal copy and support/contact commitments.
- [ ] Production accessibility audit, screen-reader pass, responsive browser screenshots, end-to-end tests and deployment.

## Validation status
- Research sources read and recorded in `docs/design/DESIGN_RESEARCH_INDEX.md`.
- Latest listing-layout and responsive hero changes: `npm run typecheck`, `npm run lint`, and `npm run build` passed. (One typecheck run overlapped with build-generated `.next` types and failed transiently; a subsequent sequential typecheck/lint both passed.)
- HTTP smoke checks against the refreshed production app returned 200 for `/` and `/marketplace-hero-v2.webp`; homepage HTML references the updated collage alt text and the asset is served as WebP. Search/category smoke checks also passed earlier for `/search?q=chair&city=Pune`, `/categories/mobiles`, and `/categories`.
- Latest `npm audit`: 0 vulnerabilities.
- HTTP smoke checks passed for the 19 core public/system route URLs, all ten category-detail slugs, and hero/category image delivery. `/api/contact` correctly returned 503; unknown route returned 404.
- Replacement hero WebP alpha verified: RGBA-derived 1536×1024 WebP, alpha range 0–255, transparent outer corners, artwork bounds `(31, 88, 1518, 925)`. Ten category WebP assets are served with `image/webp` content types.
- Browser screenshot and visual/accessibility audit at the six specified viewport sizes: not performed; no browser binary/screenshot tooling is installed. Responsive styling has code-level checks but still needs browser QA. No launch-readiness claim.

## Next-stage handoff
Stage 2 should add only authentication routes/flows, respect the public component system, implement auth callback/error/session behavior, wire header account access and preserve return intent. Continue on the same repository and branch. Later backend stage owns authoritative contracts, RLS, contact delivery audit and payment verification. Consult `MEMORY.md`, `DECISIONS.md`, `ROUTE_INVENTORY.md`, design docs and supplied skill source.
