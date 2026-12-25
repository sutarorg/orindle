# Account Pages Redesign — Design Spec Manifest & Route-to-Functionality Map

Branch: `arena/8467a4bf-orindle` (from `81212f17bd8f4a6d8b1e0c01957234a308a46542`)
Date: 25 December 2026

## 1. Page Design Specs

| Route | Spec file | Primary redesign focus |
|---|---|---|
| `/my-listings` | [`pages/MY_LISTINGS.md`](./pages/MY_LISTINGS.md) | Compact header, real quota progress, 3 filters (All, Active, Under review), image-first cards, visible reviewer notes, contextual actions + confirmation dialog |
| `/enquiries` | [`pages/ENQUIRIES.md`](./pages/ENQUIRIES.md) | WhatsApp/Gmail-inspired two-pane inbox (desktop) & dedicated list→detail flow (mobile), deep-linkable `?scope=&id=&q=`, real contact/status actions, zero fake chat |
| `/favourites` | [`pages/FAVOURITES.md`](./pages/FAVOURITES.md) | Image-first saved-listing card grid consistent with public cards, safe RLS projection (no migration), honest unavailable state, accessible remove |
| `/profile` | [`pages/PROFILE.md`](./pages/PROFILE.md) | Identity & live public preview card (initials avatar, public vs private distinction), structured field groups, preserved `updateProfile` contract |
| `/subscription` | [`pages/SUBSCRIPTION.md`](./pages/SUBSCRIPTION.md) | Two aligned Free/Premium cards from canonical `lib/marketplace.ts`, contextual Premium CTA inside card respecting `paymentsGate()`, transparent terms |
| `/analytics` | [`pages/ANALYTICS.md`](./pages/ANALYTICS.md) | Premium gate preserved, real 30-day daily views + enquiries SVG chart, accessible data table disclosure, responsive per-listing performance |
| `/settings` | [`pages/SETTINGS.md`](./pages/SETTINGS.md) | Organized settings centre with security, privacy/data, standalone sign-out, and separated danger zone with explicit deactivation confirmation |

Companion records:
- Research and decisions: [`RESEARCH_AND_DECISIONS.md`](./RESEARCH_AND_DECISIONS.md)
- Implementation status: [`IMPLEMENTATION_STATUS.md`](./IMPLEMENTATION_STATUS.md)

## 2. Site-Wide Scrollbars, Overflow & Shared Account Styles

| Area | Files | What changed |
|---|---|---|
| Global scrollbars & overflow | `app/globals.css`, `app/app.css`, `app/navigation.css`, `app/admin/admin.css` | Replaced `overflow-x: clip` on `html`/`body` with `overflow-x: visible` + `scrollbar-width: none` and WebKit `::-webkit-scrollbar` hiding so visual tracks disappear without disabling scroll or clipping content; added accessible `.scroll-region` styling and `scroll-padding`; fixed horizontal overflow in `/billing`, `/pricing`, and admin tables. |
| Account workspace design system | `app/account.css`, `components/page-shell.tsx`, `app/layout.tsx` | Shared ORINDLE token-aligned account header, cards, badges, single-DOM responsive Enquiries inbox, mobile `.acct-card-header` stacking, responsive SVG analytics chart, and internal scroll-region focus/affordance styles. |
| Shared helpers | `lib/listing-groups.ts`, `lib/enquiries-data.ts`, `lib/subscription-status.ts`, `lib/analytics-series.ts` | Pure unit-tested helpers for the 3 My Listings tabs, Enquiries deep-link/search/initials, Subscription status derivation (including fixed `current_period_end`), and continuous 30-day Analytics series. |

## 3. Route-to-Functionality Map (Baseline vs Redesigned Contracts)

Every control below preserves existing server actions, database functions, RLS policies, and ownership checks.

| Route | Control | Real data source | Action / Endpoint | Expected state change | Authorization | Result feedback |
|---|---|---|---|---|---|---|
| `/my-listings` | Allowance & plan display | `public.my_plan()` | Read-only query | None | `requireViewer` + `asViewer` (`auth.uid()`) | Real `active_count` / `quota` progress |
| `/my-listings` | Filter tabs (`All`, `Active`, `Under review`) | `public.listings` (`owner_id = $1`, `status <> 'archived'`) + `myListingStatusCounts` | Link navigation (`?group=`) | Filters visible rows; `All` shows all non-archived statuses | `requireViewer` + RLS `listings_owner` | Active tab highlight, real counts, distinct empty state |
| `/my-listings` | `Post an Ad` CTA | Static route `/post-ad` | Navigation to `/post-ad` | Opens existing listing composer | `requireViewer` | Navigates to `/post-ad` |
| `/my-listings` | `Edit` / `View` / `Appeal` links | Listing `status` & `slug` | Navigation to `/my-listings/[id]/edit`, `/listing/[slug]`, `/contact?kind=appeal` | Opens existing route | `requireViewer` / public RLS | Existing destination page |
| `/my-listings` | Status transitions (`submit`, `withdraw`, `pause`, `resume`, `renew`, `sold`, `archive`) | `ACTIONS[status]` from `lib/listing-actions.ts` | `transitionListing` server action → `public.listing_transition(id, action)` | Enforces DB state machine; `archive` marks archived; `sold` marks sold | `requireViewer` + `SECURITY DEFINER` `private.actor()` + `owner_id` check | Pending state, inline `role="status"` / `role="alert"`; confirmation dialog for `Delete` (`archive`) and `Mark sold` (`sold`) |
| `/enquiries` | `Received` / `Sent` scope toggle | `public.enquiries` (`seller_id = $1` vs `buyer_id = $1`), `public.public_profiles`, `public.listings` (live published only) | URL state `?scope=received\|sent` | Switches list scope & selection | `requireViewer` + RLS `enquiries_party` | Real counts, real `new` badge only when `status='new'` in Received |
| `/enquiries` | Search input | Loaded viewer enquiries (max 200) | Client filter + URL `?q=` | Filters list by participant, listing title, message | Owner-scoped already | Visible result count & no-results clear state |
| `/enquiries` | Select enquiry / Mobile Back | Viewer's loaded enquiries matched by UUID `?id=` | History pushState + popstate sync | Opens detail pane (desktop) / dedicated detail view (mobile) | Matched strictly against viewer's RLS rows | Selected highlight, deep-linkable URL, calm prompt if none/not found |
| `/enquiries` | `Reply by email` / `Reply by phone` | `enquiries.reply_preference` (`email\|phone`) & `reply_contact` (Received only) | `mailto:` / `tel:` link | Opens user's mail/phone handler | Visible only to enquiry parties under RLS | Shows actual `reply_contact` only for Received enquiries |
| `/enquiries` | `Mark read` / `Mark replied` / `Mark closed` | `enquiries.status` (`new\|read\|replied\|closed`) | `updateEnquiry` server action → `public.set_enquiry_status(id, status)` | Updates enquiry status & revalidates `/enquiries` and layout unread count | `requireViewer` + `SECURITY DEFINER` `seller_id = v_uid` | Pending state, inline status/alert, updated status badge & list indicator |
| `/favourites` | Saved listings grid | `public.my_favourites()` left-joined to live published `public.listings`, `public.categories`, `public.listing_images` | Read-only query under `asViewer` | None | `requireViewer` + RLS `favourites_own`, `listings_public`, `images_follow_listing` | Real public listing facts; calm non-linked unavailable state when not public |
| `/favourites` | `Remove` from favourites | `favourites.listing_id` | `setFavourite` server action (`on='false'`) → `public.set_favourite(id, false)` | Deletes row from `public.favourites` | `requireViewer` + `SECURITY DEFINER` `user_id = v_uid` | Pending state, item removed, confirmation status |
| `/profile` | Identity & live public preview | `public.profiles` + `public.private_contacts` | Live local state preview before save | Updates preview card live | `requireViewer` + RLS `profiles_own` | Shows public fields only in preview; links to `/seller/[username]` |
| `/profile` | `Save profile` & visibility toggles | `display_name`, `username`, `bio`, `state`, `city`, `phone`, `show_call`, `show_whatsapp`, `enquiry_email`, `marketing_consent` | `updateProfile` server action → `public.update_profile(jsonb)` | Updates `profiles`, `private_contacts`, and `consents` (on marketing change) | `requireViewer` + `SECURITY DEFINER` `private.actor()` | Pending state (no double submit), preserved inputs on error, inline success/error |
| `/subscription` | Free & Premium plan cards | `lib/marketplace.ts` `pricing` + `public.my_plan()` + `public.my_subscription()` + `paymentsGate()` | Read-only + status display | Displays truthful current plan and provider state | `requireViewer` + `asViewer` + `paymentsGate()` | Truthful active/pending/closed/expired/cancelled states |
| `/subscription` | `Subscribe to Premium` / `Resume checkout` | `paymentsGate()`, `x-nonce`, `env().razorpay.keyId`, `my_subscription()` | `CheckoutButton` → `POST /api/billing/checkout` → Razorpay Checkout.js → `POST /api/billing/verify` | Creates idempotent attempt, opens hosted provider checkout when gate is open | Verified session + same-origin + rate limit + `paymentsGate()` | Disabled + plain explanation when closed; server/provider message + safe reference ID on failure |
| `/subscription` | `Cancel at period end` | Active `my_subscription()` row | `CancelButton` → `POST /api/billing/cancel` | Calls Razorpay `cancel_at_cycle_end: true` & `request_subscription_cancel` | Verified session + same-origin + `paymentsGate()` + own row | Pending state, truthful period-end confirmation or error |
| `/analytics` | Premium gate & 30-day daily series + per-listing list | `public.my_plan()`, `public.listing_view_daily`, `public.enquiries`, `public.listings` | Read-only query under `asViewer` | None | `requireViewer` + `my_plan()='premium'` + RLS `views_owner` / `enquiries_party` / `listings_owner` | Free users see gate explanation & CTA only; Premium users see real totals, SVG chart, data table, sortable listing cards |
| `/settings` | Legal policy acceptance | `public.my_consent_state()` | `acceptPolicy` → `public.accept_policy(version)` | Records `terms_privacy_notice` consent | `requireViewer` + `SECURITY DEFINER` | Inline status/alert; banner disappears after acceptance |
| `/settings` | `Change email` | `viewer.email` | `changeEmail` server action (re-authenticates password, Supabase `updateUser`) | Sends confirmation link to new address | Verified session + current password + rate limit | Preserved input on error, inline status/alert |
| `/settings` | `Change password` | Session | `updatePassword` server action (Supabase `updateUser` + signOut others) | Changes password, revokes other sessions | Verified session + rate limit | Resets form on success, inline status/alert |
| `/settings` | `Download my data (JSON)` | `/api/account/export` | GET download | Downloads owner's own JSON export | Verified session | File download |
| `/settings` | `Send request` (privacy) | `correction` / `deletion` + message | `requestPrivacy` server action → `private.submit_ticket('privacy', ...)` | Creates support ticket with `ORD-…` reference | Verified session + IP rate limit | Inline status with `ORD-…` reference or error |
| `/settings` | `Deactivate my account` | Confirmation input `DEACTIVATE` + confirmation dialog | `deactivateAccount` → `public.deactivate_account()` + `auth.signOut()` | Pauses live listings, hides contacts, sets `deactivated`, signs out | Verified session + typed `DEACTIVATE` + explicit confirmation | Confirmation dialog with Escape/focus management; redirects to `/` on success |
| `/settings` | `Sign out` | Standalone form | `signOut` server action | Ends session, redirects to `/login` | Authenticated session | Redirects to `/login` |
