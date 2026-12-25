# Page Design Spec — `/subscription`

Route: `/subscription`
Status: Implemented in `arena/8467a4bf-orindle`
Design authority: `docs/design/ORINDLE_DESIGN_SYSTEM.md`

## 1. Purpose & User Job
Make the Free vs Premium seller plans immediately legible, place the Premium purchase/checkout or active-plan management action directly inside the Premium card, and state billing, cancellation, and direct-deal terms transparently without dark patterns.

## 2. Canonical Plan Data & Payment Gate Rules
- Plan prices and benefits are read exclusively from `pricing` in `lib/marketplace.ts` (`Free ₹0 forever`, `Premium ₹499 per month`) and `PREMIUM_MONTHLY_PRICE` (`49,900` paise INR) — never duplicated ad hoc.
- Account state comes from `public.my_plan()` and `public.my_subscription()` under `asViewer`.
- Payment provider is Razorpay Subscriptions (`/api/billing/{checkout,verify,cancel}`). Dodo Payments is NOT integrated.
- `paymentsGate()` is strictly respected in both UI and API routes: when closed, the Premium CTA renders disabled with plain explanation (`Premium checkout is not open. No approved payment provider is configured for this environment yet, so nothing can be charged.`). No gate bypass or fake payment success is ever shown.

## 3. Layout & State Matrix
- **Compact workspace header**: Title `Subscription`, concise explanation, and direct `Billing history` link (`href="/billing"`).
- **Current Plan Status Strip**: Displays truthful current plan (`Free`, `Premium active`, `Premium · cancelled at period end`, `Renewal attention needed`, `Checkout in progress`, `Payment authorization pending`) and real active listing allowance (`{active_count} of {quota} active listings used`).
- **Two Well-Aligned Plan Cards** (`Free` and `Premium`, stacked cleanly on mobile with full-width CTA):
  - **Free card**: `₹0 / forever`, exact benefits from `pricing[0]`, truthful `Current plan` indicator (when Free) or calm downgrade note (when Premium).
  - **Premium card**: Visually prominent with restrained Forest/Lime border (no false urgency, countdowns, or fake testimonials), `₹499 / per month`, exact benefits from `pricing[1]`, and **contextual action inside the Premium card**:
    - Gate closed (Free): disabled `Subscribe to Premium · ₹499/month` button + clear `Premium checkout is not open.` status message.
    - Gate open (Free / expired / cancelled): `CheckoutButton` wired to `/api/billing/checkout` with nonce-bearing Razorpay Checkout.js; resumes existing idempotent attempt when `status === 'created'`.
    - Checkout in progress (`pending` / `authenticated` without `checkout_verified_at`): `Resume checkout` button reusing stored idempotency key & provider subscription ID.
    - Payment authorization received (`checkout_verified_at` set, awaiting first captured invoice): truthful status notice + `Refresh status` link.
    - Active Premium (`plan.plan === 'premium' && period`): paid-through date, renewal status, and existing `CancelButton` (`Cancel at period end`) or cancelled-at-period-end confirmation.
    - Renewal issue (`past_due` with unexpired period): clear caution copy showing remaining paid period + link to `/billing`.
- **Transparent Billing & Direct-Deal Disclosure Card**: Plain-language summary of ₹499/month recurring billing, cancel-anytime-at-period-end behaviour, and the fact that buyers pay sellers directly (ORINDLE never handles item purchase payments or escrow).
