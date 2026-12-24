# Premium checkout failure — root-cause report (partial)

Status: **not reproduced end to end; provider and configuration questions open.** No production request was made, and no live
checkout was started. Re-run only in a test environment with test credentials.

## 1. Observed message

"Premium checkout could not be started. Nothing was charged."

## 2. Where that exact text comes from (code)

`components/billing/subscription-controls.tsx` shows this string in three cases only:

1. `fetch('/api/billing/checkout')` throws (network failure or blocked request).
2. The server response is not OK **and** has no `message` field, or has no `keyId`/`providerSubscriptionId`.
3. Any exception in `openWith()`, which includes loading `https://checkout.razorpay.com/v1/checkout.js`
   (script blocked, CSP rejection, or a load error) and constructing the Razorpay instance.

Every server branch of `app/api/billing/checkout/route.ts` returns JSON with a specific `message`
(for example "Premium checkout is not open. Nothing was charged." when the gate is closed). So the owner's
exact text means the failure was **client side or transport side**, not a server gate refusal.
The likely candidates are therefore (a) the checkout script not loading or not being allowed, or (b) a non-JSON response
from the platform (for example a 500 or timeout page). Neither has been proven from logs.

## 3. Checks made

| Check | Result |
|---|---|
| CSP (`middleware.ts`) | `script-src 'self' 'nonce-…' 'strict-dynamic'`; `connect-src` and `frame-src` list `checkout.razorpay.com` and `api.razorpay.com`; the checkout script is added with the request nonce. Under `strict-dynamic` the script is permitted. Not yet proven in a browser. |
| Production env names (Vercel, names and scopes only) | `APP_ENV`, `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `DATABASE_URL`, `SITE_URL`, `APP_SECRET`, `CRON_SECRET`, `TRUSTED_IP_HEADER`, `RAZORPAY_MODE`, `RAZORPAY_APPROVAL_REF` are present for production and preview. The list response was truncated, so `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET` and `RAZORPAY_PLAN_ID` could not be confirmed present from this list. |
| Values | Not read. Vercel returned encrypted values only. |

## 4. Findings that need the owner's decision (do not act without it)

1. **Gate state is unclear.** `RAZORPAY_APPROVAL_REF` is set in production, and `RAZORPAY_MODE` is set. The
   repo docs say live activation is still blocked pending written provider approval. If `RAZORPAY_MODE` is `live`
   and all Razorpay credentials are present, `paymentsGate()` returns open, which would allow a real charge. The
   owner must confirm (a) which mode is set, (b) whether a written approval exists, and (c) whether the approval reference is genuine.
   If there is no approval, the mode should be set to test or the ref removed. **Nothing was changed here.**
2. **Possible secret exposure risk.** Vercel reports `readable-secret` on `SUPABASE_SERVICE_ROLE_KEY`, `DATABASE_URL`, `APP_SECRET`,
   and `CRON_SECRET`. Rotating these and marking them sensitive is recommended. This report contains no values.
3. **Provider decision.** Dodo has no written approval for this model (see RESEARCH_AND_DECISIONS.md §4).

## 5. Fix plan (after findings 1–2 are resolved)

- Surface the server `message` and a reference ID for transport failures, so the owner's report can be matched to logs.
  The current generic message hides the cause.
- Add a Playwright test with a stubbed checkout script to prove the CSP and load path.
- Test-mode end-to-end: create attempt → attach → checkout → verified webhook → ledger row → Premium active → cancel → billing history.
  This needs Razorpay test credentials and a test plan, which are not confirmed present.
