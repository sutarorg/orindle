# Page Design Spec — `/analytics`

Route: `/analytics`
Status: Implemented in `arena/8467a4bf-orindle`
Design authority: `docs/design/ORINDLE_DESIGN_SYSTEM.md`

## 1. Purpose & Honest Scope
Give Premium sellers genuine 30-day visibility into how buyers discover and enquire on their listings using real `public.listing_view_daily` and `public.enquiries` aggregates — while keeping Free users cleanly gated with zero data leakage.

## 2. Authorization, Gating & Data Semantics
- Guarded by `requireViewer('/analytics')` and executed inside `asViewer(viewer, ...)`.
- First checks `public.my_plan()`. If `plan !== 'premium'`, returns `null` immediately (and RLS `views_owner` independently blocks `listing_view_daily` reads for non-Premium users). Free users see a structured Premium benefit card with direct `/subscription` and `/pricing` CTAs.
- Preserves existing 30-day window definition:
  - Daily views from `public.listing_view_daily v JOIN public.listings l ON l.id = v.listing_id WHERE l.owner_id = $1 AND l.status <> 'archived' AND v.day > current_date - 30`.
  - Daily received enquiries from `public.enquiries e JOIN public.listings l ON l.id = e.listing_id WHERE l.owner_id = $1 AND l.status <> 'archived' AND e.seller_id = $1 AND e.created_at > now() - interval '30 days'`.
  - Per-listing totals across the seller's own non-archived listings (`limit 100`), including real `image_id`, `slug`, `title`, `status`, `views`, and `enquiries`.
- Continuous 30-day calendar date series is constructed from database `current_date` (`db_today - 29` through `db_today`) aligned to the database timezone so view days and enquiry dates match without drift. Dates with no recorded event display confirmed `0` — never random or invented values. Own-listing exclusion and owner self-view exclusion remain untouched.

## 3. Layout, Chart & Accessibility
- **Header**: Title `Analytics`, clear `Last 30 days` date range label, and one-sentence privacy/methodology note (`One view per visitor per listing per day; your own visits are excluded.`).
- **Top Summary Cards**: Genuine totals only — `Views (30 days)`, `Enquiries (30 days)`, and `Top listing` (shown only when a listing has real views or enquiries).
- **Daily Activity Chart (`components/account/analytics-chart.tsx`)**:
  - Lightweight custom responsive SVG (zero added npm dependencies; `viewBox` scales fluidly from 320px to 1920px with zero horizontal scroll).
  - Dual series differentiated by both color and line/marker style (never color alone): solid Forest `#084735` line + filled circles for Daily views; dashed `#2A6F97` (Info/blue-teal, WCAG AA contrast) line + diamond markers for Daily enquiries, plus clear legend.
  - Readable integer Y-axis ticks and evenly spaced X-axis date labels (4 ticks on narrow mobile, 5–6 on desktop), interactive hover/focus tooltip readout.
  - **Honest empty/partial states**: if no non-archived listings exist → calm `No listings to measure yet` + `Post an Ad`; if listings exist with 0 views and 0 enquiries → honest `No activity in the last 30 days yet` notice instead of a fake rising chart.
  - **Accessible text equivalent**: Native `<details>` disclosure (`Daily data table (accessible text equivalent)`) presenting all 30 real daily date, views, and enquiries values in a clean, mobile-friendly stacked/tabular layout.
- **Per-Listing Performance Section (`components/account/analytics-listings.tsx`)**:
  - Client-side sort control (`Most views`, `Most enquiries`, `Highest enquiry rate`, `Title A–Z`) operating strictly on real returned values.
  - Responsive layout: clean table on desktop (`>=680px`) and stacked key/value listing performance cards on mobile (`<680px`) — zero horizontal scrolling.
