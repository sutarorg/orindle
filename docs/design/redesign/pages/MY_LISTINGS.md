# Page Design Spec — `/my-listings`

Route: `/my-listings`
Status: Implemented in `arena/8467a4bf-orindle`
Design authority: `docs/design/ORINDLE_DESIGN_SYSTEM.md` (Forest/Lime/Neutral tokens, Manrope Variable, 4px spacing base)

## 1. Purpose & User Job
Allow a signed-in ORINDLE seller to immediately understand how much active listing allowance they have used, scan all of their ads with clear real statuses (including drafts, paused, rejected, sold, expired and removed listings under `All`), read any reviewer notes, and execute allowed next actions with minimal friction.

## 2. Real Data & Authorization
- Guarded by `requireViewer('/my-listings')` and queried via `asViewer(viewer, ...)` under RLS (`listings_owner`, `categories_read`, `enquiries_party`).
- `public.my_plan()` provides real `plan` (`free | premium`), `quota` (`10 | 30`), and `active_count` (`pending_review + published`).
- `myListings(viewer, GROUPS[group].statuses)` queries `public.listings` joined to `public.categories`, returning `id, slug, title, price_type, price_paise, condition, city, state, locality, status, status_reason, published_at, updated_at, expires_at, category_name, image_id, version, views, enquiries`.
- `myListingStatusCounts(viewer)` provides real per-status counts excluding `archived`.

## 3. Exact Filter Group Mapping
`lib/listing-groups.ts` defines **exactly three visible filter groups**:
1. `All` (`?group=all` / `/my-listings`): `statuses: null` → every listing owned by the viewer with `status <> 'archived'` (includes `published`, `pending_review`, `draft`, `paused`, `rejected`, `sold`, `expired`, `removed`).
2. `Active` (`?group=active`): `statuses: ['published']`.
3. `Under review` (`?group=review`): `statuses: ['pending_review']`.

The former `Drafts & inactive` group is removed from the UI. Legacy `?group=inactive` safely falls back to `all`. No listing records are deleted, hidden, or archived.

## 4. Layout & Visual Hierarchy
- **Compact workspace header**: Title `My listings`, concise one-line explanation, real count + plan badge (`N listings · Free/Premium plan`), and primary lime `Post an Ad` CTA (`href="/post-ad"`).
- **Listing allowance progress module**: White card with subtle Forest accent, real `{active_count} of {quota} active listing allowance used on {planName}`, accessible progress bar (`role="progressbar"`), plain-language quota rules, and contextual `/subscription` link (highlighted when at limit).
- **Three responsive segmented tabs**: Equal 3-column grid (`grid-template-columns: repeat(3, minmax(0, 1fr))`) so all three tabs and real count badges fit down to 320px with zero horizontal scrolling.
- **Image-first listing cards**:
  - Desktop: spacious horizontal card with consistent `4:3` cover photo frame (`224×168px`, or calm `ImageOff` + `No photo yet` when absent) beside structured content.
  - Mobile (`<=600px`): single clear card per row, full-width `16:10` cover photo frame, thumb-friendly `>=44×44px` actions, zero clipped text.
  - Information order: (1) Image + title + exact status badge + category tag, (2) actual price (`priceLabel`), (3) real metadata (city/state/locality, condition, real view count, real enquiry count, updated/published date in IST), (4) visible reviewer note callout (`status_reason`, never hidden in a tooltip), (5) prioritized primary action + contextual `More actions` overflow menu exposing only actions permitted by `ACTIONS[status]`.

## 5. Actions, Confirmation & Feedback
- All transitions invoke existing `transitionListing` server action → `public.listing_transition(id, action)`.
- Primary quick action surfaces the most relevant allowed action (`Edit`, `View`, `Submit for review`, `Resubmit`, `Resume`, `Renew`, `Appeal`), while remaining `ACTIONS[status]` options live in an accessible contextual menu (`aria-haspopup="menu"`, Escape & outside-click dismissal, keyboard navigation).
- Destructive/high-impact actions (`Delete` → `archive`, `Mark sold` → `sold`) require explicit confirmation in an accessible modal dialog (`role="dialog"`, `aria-modal="true"`, Escape dismissal, focus restoration).
- Pending state prevents double submission; inline `role="status"` / `role="alert"` confirms outcome.

## 6. Empty & Error States
- No listings at all (`totalCount === 0`): honest empty state with lime `Post an Ad` CTA.
- Empty selected filter (`totalCount > 0 && items.length === 0`): filter-specific explanation, `View all listings` link, and `Post an Ad` CTA.
