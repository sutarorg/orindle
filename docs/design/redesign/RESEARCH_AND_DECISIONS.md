# Seller experience redesign — research and decisions

Status: working record · Repo state inspected: `main` at `a1c0c8e` · Date: 24 December 2026

## 1. What was actually inspected

| Source | Accessed | What was checked | Confidence |
|---|---|---|---|
| OLX India Help Center — "How can I post an ad?" | 24 Dec 2026 | Official published posting steps (Sell → category → details → images → price → location → goes live after review) | Official help text; may lag the app |
| OLX India Help Center — "Where can I see the Ads that I posted?" | 24 Dec 2026 | My Ads groups: Active (live), Inactive (expired or deleted by user), Pending (quality check), Moderated (rejected) | Official help text |
| ORINDLE repo (`components/`, `app/`, `lib/`, `middleware.ts`, SQL migrations) | 24 Dec 2026 | Real navigation, account pages, status enum, enquiry statuses, payment code, CSP | Direct evidence |
| Vercel project env (names, scopes, encryption flags only) | 24 Dec 2026 | Presence of payment-related variable names | Values were NOT read |

Not yet done (honest gap): a live, signed-in walkthrough of olx.in on desktop/mobile, and the
second and third competitor reviews the brief asks for. Those need a browser session and are
listed as open in `IMPLEMENTATION_STATUS.md`. No OLX UI claim beyond the two help articles above is made here.

## 2. Patterns adopted and why

| Pattern | Evidence | Applied to ORINDLE as |
|---|---|---|
| "My Ads" grouped by real lifecycle state (live / pending review / inactive / rejected) | OLX help: Active, Pending, Moderated, Inactive | My Listings groups: All · Active · Under review · Drafts & inactive, mapped onto real statuses (see §3) |
| Posting as ordered steps ending in a review step | OLX help steps 1–7 | Post an Ad wizard (planned, Phase E); submission still goes to `pending_review` only |
| Compact, icon-led header for signed-in users | Common marketplace pattern; brief §5 | Desktop: icon My listings, Inquiries (real count), profile menu, Post an Ad |
| Fixed bottom bar with a raised primary action on phones | Android compact navigation guidance (developer.android.com) | Mobile five-item bar with centred Post an Ad; Profile opens a sheet |
| One navigation system per viewport; no repeated account row | Brief §5.4; Nielsen heuristic 4 (consistency) | Removed the account-wide nav row from every account page |
| Visible focus only for keyboard users | WCAG 2.2 focus visible; owner request | Pointer taps set an input-mode flag; the decorative white box is hidden for pointer input, full ring kept for keyboard |

## 3. Decisions taken in this slice

1. **Status groups.** `All` = every status except `archived` (existing behaviour). `Active` = `published`.
   `Under review` = `pending_review`. `Drafts & inactive` = `draft`, `paused`, `rejected`, `sold`, `expired`, `removed`.
   Every row still shows its exact status badge. `rejected` is grouped with inactive because it needs owner action
   rather than review; this is a judgement call the owner may change in one line (`lib/listing-groups.ts`).
2. **Inquiries badge.** The enquiry status enum is `new | read | replied | closed` (`supabase/migrations/20261222000001_schema.sql`).
   `new` on the seller's own rows is the only robust "unread" meaning, and `set_enquiry_status` can move it to `read`.
   The badge therefore counts `status = 'new'` for `seller_id = viewer`. A failed lookup shows no badge (logged), never an invented number.
3. **Account navigation source of truth.** `lib/account-menu.ts` holds the six destinations in the specified order
   (Favourites, Profile, Subscription, Billing, Analytics, Settings). Desktop menu and mobile sheet both read it.
4. **Sign-out** reuses the existing `signOut` server action; no new auth path.
5. **No new routes.** No dashboard/home page was created; `/admin/**` was not touched.
6. **Payments.** Not changed in this slice. See `docs/repair/CHECKOUT_FAILURE_ROOT_CAUSE.md`.

## 4. Provider decision (payments) — status

- Dodo Payments: the repo already records (`docs/design/STAGE_6_RESEARCH_AND_DECISIONS.md`, `docs/repair/RESEARCH_REGISTER.md`) that
  Dodo's merchant policy was reviewed and no written approval exists for ORINDLE's marketplace model. **Dodo is not integrated and must not be enabled**
  without written eligibility confirmation from Dodo for this exact model. This slice does not change that.
- Razorpay: the code path exists behind a fail-closed gate. Live mode requires `APP_ENV=production`, `RAZORPAY_MODE=live`,
  full credentials and a recorded `RAZORPAY_APPROVAL_REF`. Whether that gate is open in production could not be confirmed without reading
  encrypted values; see the root-cause report. **The owner must confirm the provider choice and the approval status in writing.**

## 5. Competitor and standards sources to complete (not yet fetched)

- Baymard mobile product-list and filtering research; NN/g ten usability heuristics; W3C WCAG 2.2; Android navigation bar guidance.
  These are cited as standards only where a pattern is applied above. Full review is pending.
