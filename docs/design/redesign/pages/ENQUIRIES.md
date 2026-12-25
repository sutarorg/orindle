# Page Design Spec — `/enquiries`

Route: `/enquiries`
Status: Implemented in `arena/8467a4bf-orindle`
Design authority: `docs/design/ORINDLE_DESIGN_SYSTEM.md`

## 1. Purpose & Honest Scope Boundary
Present the signed-in user's real received and sent listing enquiries in a familiar, low-friction inbox layout inspired by WhatsApp Web's two-pane navigation and Gmail's right-side reading pane — **without fabricating real-time chat, message composers, delivery ticks, typing indicators, online status, or multi-message threads**.

ORINDLE's real schema (`public.enquiries`) stores one enquiry record per `(buyer, listing)` pair with `id, listing_id, listing_title, buyer_id, seller_id, message, reply_preference ('email'|'phone'), reply_contact, status ('new'|'read'|'replied'|'closed'), created_at`.

## 2. Real Data & Security Model
- Guarded by `requireViewer('/enquiries')` and queried via `asViewer(viewer, ...)` under RLS (`enquiries_party`).
- Query selects rows where `seller_id = $1 or buyer_id = $1`, ordered by `created_at desc limit 200`.
- Safe participant display names (`display_name`, `username`, `city`, `state`) are joined from `public.public_profiles` (explicitly safe public projection — never `private_contacts`, never auth email, never inactive profiles).
- Listing context is left-joined from `public.listings` and `public.listing_images` ONLY when `l.status = 'published' and coalesce(l.expires_at > now(), true)` under RLS `listings_public` and `images_follow_listing`. If absent, UI shows a truthful unavailable state instead of a broken link.
- `reply_contact` is rendered ONLY for Received enquiries (`seller_id === viewer.id`) where RLS already authorises the seller to see the buyer's chosen reply contact.

## 3. Responsive Layout & Deep Linking
- URL state: `?scope=received|sent&id=<uuid>&q=<search>`.
- **Desktop / Tablet wide (`>=900px`)**: Calm full-width two-pane white panel (`.enquiries-inbox`).
  - Left pane: `Received` / `Sent` segmented switcher with real counts and real `new` badge (shown only when `status = 'new'` in Received), search field filtering participant/listing/message, and keyboard-scrollable enquiry list (`tabIndex={0}`, `aria-label="Enquiry list"`, visible item count & subtle scroll edge affordance, hidden scrollbar track). Each item shows initials avatar (calculated from safe name, never a fabricated photo), participant name, listing title, one-line message preview, IST timestamp, status badge, and unread indicator only when `status === 'new'`.
  - Right pane: Selected enquiry detail with compact participant header, listing context card (live link or calm unavailable notice), clearly directed message card (incoming vs outgoing), available contact/status actions, or tasteful `Select an enquiry` empty prompt when no valid enquiry is selected.
- **Mobile (`<900px`)**: Natural single-page flow (no nested fixed-height scroll panes).
  - Initial view shows the searchable `Received` / `Sent` list.
  - Tapping an enquiry opens a dedicated detail view with a clear `← Back to enquiries` control (`>=44×44px`), updates URL via `history.pushState`, supports browser Back/Forward, and respects mobile bottom bar safe-area padding.

## 4. Real Actions & Constraints
- **Received enquiries**:
  - Reply actions strictly limited to `reply_preference === 'email'` (`mailto:<reply_contact>`) or `reply_preference === 'phone'` (`tel:<reply_contact>`). No WhatsApp action unless explicitly supported by data.
  - Status actions wired to existing `updateEnquiry` server action → `public.set_enquiry_status(id, status)`: `Mark read`, `Mark replied`, `Mark closed` (showing only valid changes from current status; explicit control preserved — no fabricated read receipts).
- **Sent enquiries**:
  - Clearly labelled as `Your enquiry`, showing the sent message and truthful note that the seller responds directly using the chosen contact method. No fake reply composer or send button.
