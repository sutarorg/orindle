# ORINDLE Shared Project Memory

## Product
- ORINDLE is an India-first all-category classifieds marketplace, direct buyer/seller transaction model; it is not cart/checkout commerce.
- Buyers browse/contact free; ORINDLE takes no commission on completed sales.
- Free ₹0: up to 10 active listings and 5 photos each, standard placement, basic profile, enquiries, Call/WhatsApp, manage/edit.
- Premium ₹499/month: up to 30 active listings and 5 photos each, clearly disclosed featured placement, seller storefront, enquiries, Call/WhatsApp, analytics, priority support.
- Website only. No app badges. No fabricated inventory, metrics, testimonials or verification.
- Contact submissions are meant for tejassutar.business@gmail.com via Resend, with persistence and delivery tracked independently.

## Design authority
- The attached `orindal-inspired-universal-ui-design-skill.md` was read in full and copied to `docs/design/ORINDAL_DESIGN_SKILL_SOURCE.md`.
- `docs/design/ORINDLE_DESIGN_SYSTEM.md` applies its forest-green/lime/white visual DNA, Plus Jakarta Sans preference, spacing and rounded surfaces, restrained motion, accessibility and page-specific archetype guidance. Do not replace with generic/Geist aesthetic.
- User-supplied Orindal homepage screenshot is the visual reference for its design system, UI/UX and font, not a dimensions/pixel-size template. Current homepage uses a verified alpha-transparent hero collage enlarged within its right-hand column plus ten locally generated category images; all are illustrative and never represent live listing inventory. Shared interior page headers, breadcrumbs, cards/focus states and process bands now carry the forest/lime visual language. Listing, guide, saved-item and 404 states have clearer page intros and recovery actions. The seller-plans panel shows distinct Free and Premium summary cards with exact prices, listing/photo limits and clear links to full details. Search and category detail now share a responsive listing workspace: on desktop, filter controls sit in a dedicated left card beside results; tablet/mobile stack the filters above results. Sorting lives with results, filters are GET/URL-backed, and empty inventory remains explicit. The homepage uses a larger crop of the existing transparent hero artwork and hides it on mobile. The newly generated close-packed hero candidate has a flattened checkerboard (no alpha), so it remains unintegrated; do not key it into the page because earlier experiments left visible artifacts. A second ten-image batch of extension category-art candidates is stored in `public/categories/extended/` and intentionally is not wired into the active taxonomy pending operator review. Twenty total images have now been generated in two batches; wait for another explicit “continue” before any more.

## Current implementation (Stage 1)
- Next.js App Router + TypeScript + Tailwind CSS 4, app-level CSS tokens, Lucide icons.
- 17 public route families documented and implemented, plus a shared not-found system-page design spec; 18 page specifications total. Route-level details in `ROUTE_INVENTORY.md` and `docs/design/PAGE_DESIGN_MANIFEST.md`.
- No connected Supabase, authentication, CMS, payment provider, listing data or production contact service; no secrets in source.
- `/api/contact` is an explicit 503 integration boundary. Contact form must not show success.
- Category names are starter product configuration, not user-generated inventory and need operator taxonomy review.
- Seller/account CTA controls are unavailable pending auth/seller tools. Auth/dashboard/admin/legal/backend stages remain deferred.

## Latest continuation status (2026-12-20)
- Implemented desktop-left filter cards on `/search` and `/categories/[slug]`; filter GET state is retained, sort is beside the results heading, and layouts stack at tablet/mobile breakpoints. Empty inventory is stated plainly; no listings/counts are fabricated.
- Replaced the previous hero asset with the user's new close-packed collage at `public/marketplace-hero-v2.webp` (new URL to bypass stale image caches). The supplied Photoroom PNG has genuine RGBA alpha; the integrated optimized WebP was checked for alpha (range 0–255, transparent corners). The earlier checkerboard/RGB candidates were removed. Hero remains enlarged on desktop/tablet and hidden on mobile; the latest pass reduced top and bottom hero spacing at desktop, tablet and mobile breakpoints.
- Latest checks passed: `npm run typecheck`, `npm run lint`, `npm run build`, `git diff --check`, `npm audit --omit=dev` (zero vulnerabilities), plus HTTP smoke checks for search/category pages and hero asset.
- Browser/viewport visual QA remains outstanding; no browser executable is installed. Do not claim launch readiness.

## Handoff constraints
- Read `BUILD_STATUS.md`, `DECISIONS.md`, `ROUTE_INVENTORY.md`, this memory, design docs and source skill before later work.
- Prompt 6 remains integration authority; define real API contracts, RLS, payment eligibility/approval, contact persistence + Resend outcomes, state models and launch readiness.
- Never store secrets or service-role credentials in client code or Git. Use secure integration/environment facilities.
