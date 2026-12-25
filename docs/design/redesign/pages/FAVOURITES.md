# Page Design Spec — `/favourites`

Route: `/favourites`
Status: Implemented in `arena/8467a4bf-orindle`
Design authority: `docs/design/ORINDLE_DESIGN_SYSTEM.md`

## 1. Purpose & User Job
Give buyers a clear, image-led collection of saved listings that matches ORINDLE's public listing card language, makes saved items easy to reopen or remove, and keeps unavailable saved listings calm and honest.

## 2. Real Data, RLS & Migration Decision
- Guarded by `requireViewer('/favourites')` and queried via `asViewer(viewer, ...)`.
- Query joins `public.my_favourites()` (which scopes strictly to `f.user_id = auth.uid()`) with a `LEFT JOIN public.listings l ON l.id = f.listing_id AND l.status = 'published' AND coalesce(l.expires_at > now(), true)`, `LEFT JOIN public.categories c ON c.slug = l.category_slug`, and a cover image subquery on `public.listing_images`.
- Because existing RLS policies (`favourites_own`, `listings_public`, `images_follow_listing`, `categories_read`) already authorize authenticated reads of public fields of live listings, **no database schema migration is required** (`my_favourites()` remains backward-compatible and unchanged).
- A saved item is treated as `available: true` ONLY when `f.available === true && l.title !== null`. Otherwise it renders as unavailable with zero leaked private/non-public data.

## 3. Layout & States
- **Compact workspace header**: Title `Favourites`, concise description, accurate saved count summary (`N saved`, or `X available · Y unavailable` when unavailable items exist), and `Browse listings` CTA (`href="/search"`).
- **Responsive image-first card grid**: Matches ORINDLE's public `ListingCards` proportions (`grid-template-columns: repeat(auto-fill, minmax(min(270px, 100%), 1fr))`), 1 column on narrow mobile (320–430px), 2 on tablet, 3–4 on desktop, zero horizontal overflow.
- **Available cards**:
  - Real cover photo (`4:3` ratio via `/media/${image_id}?thumb=1`) or calm `No photo` neutral frame when none exists (never a fake photo).
  - Actual price (`priceLabel`), title (linked to `/listing/${slug}`), real location (`city, state` only when present), condition (`New`/`Used` only when present), category name (when present), and saved date (when present).
  - Clear, keyboard-accessible `Remove from favourites` control (`>=44×44px` target, `Heart` icon) wired to existing `setFavourite` server action (`on='false'`), preventing double submission and announcing removal status.
- **Unavailable cards**:
  - Calm muted surface, `Unavailable` badge, title `Unavailable listing` (NOT linked to `/listing/...`), plain explanation `This listing is no longer public.`, and safe `Remove from favourites` button.
- **Empty state**: Honest card (`Nothing saved yet`) with direct `Browse listings` (`/search`) and `Explore categories` (`/categories`) actions.
