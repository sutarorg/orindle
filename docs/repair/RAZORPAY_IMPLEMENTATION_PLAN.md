# Razorpay implementation plan (2026-12-22)

Companion to `RAZORPAY_INTEGRATION_RESEARCH.md`. This is the design actually implemented; keep it updated when code diverges.

> **Status (2026-12-22): IMPLEMENTED, gate closed.** Migration `20261222000006_razorpay_subscriptions.sql`, `lib/billing/razorpay.ts`, `/api/billing/{checkout,verify,cancel}`, `/api/webhooks/razorpay`, `lib/server/reconcile.ts` (cron), billing/subscription/admin screens and CSP are in place. Local evidence: typecheck ✓, lint 0 errors, unit 22/22, database 36/36, build ✓, e2e 13/13 (incl. fail-closed journey), load 0/2,400, audit 0. **No Razorpay account, credentials or approval exist; nothing has been called on the provider API; live mode stays blocked on the written-approval gate (D-55).**

## 1. Environment contract

| Variable | Purpose | Exposure | Validation |
|---|---|---|---|
| `RAZORPAY_KEY_ID` | API + Checkout key identifier | server config; sent to browser only inside the server-built Checkout config | non-empty when the gate is checked |
| `RAZORPAY_KEY_SECRET` | server-to-server auth; checkout signature secret | **server-only secret** | never logged, never rendered |
| `RAZORPAY_WEBHOOK_SECRET` | webhook HMAC secret (separate from key secret) | **server-only secret** | required for the webhook route to answer 2xx |
| `RAZORPAY_PLAN_ID` | environment-specific monthly ₹499 plan id | server config | non-empty; verified against the live Plan (`monthly`, `interval=1`, `amount=49900`, `currency=INR`) before checkout opens |
| `RAZORPAY_MODE` | `test` \| `live` | server config | `live` only when `APP_ENV=production`; `test` never in production |
| `RAZORPAY_APPROVAL_REF` | non-secret reference to Razorpay's written eligibility approval (date + ticket/contact) | server config | required for `live` mode; **empty today** |

Rules:
- No `NEXT_PUBLIC_` prefix, ever. No values in Git, docs, logs, errors, or public health output.
- Key-prefix sniffing (`rzp_test_`/`rzp_live_`) is deliberately **not** relied on — current docs fetched for this work do not guarantee key-id conventions; environment consistency is enforced via `RAZORPAY_MODE` + `APP_ENV` instead.
- Owner enters values in the hosting dashboard (Vercel: Project → Settings → Environment Variables), scoped per environment. We never ask for secrets in chat.

## 2. Readiness (never just "strings exist")

`readiness().payments` reports booleans only (names, no values):

| Field | True when |
|---|---|
| `code` | adapter compiled into the build (always true once merged) |
| `credentials` | key id + key secret + webhook secret + plan id all present |
| `modeConsistent` | mode ∈ {test,live} and (live ⇒ `APP_ENV=production`, test ⇒ not production) |
| `approvalRecorded` | `RAZORPAY_APPROVAL_REF` non-empty (written Razorpay approval logged by owner) |
| `providerReachable` | last Razorpay reconciliation run succeeded within 24 h (`worker_runs` job `razorpay_recon`) |
| `webhookConfigured` | webhook secret present (dashboard-side endpoint registration remains an owner action) |
| `liveEnabled` | mode=live ∧ production ∧ credentials ∧ approvalRecorded |

**Checkout gate** (`paymentsGate()`): `credentials ∧ modeConsistent ∧ (mode=test ∨ approvalRecorded)`. Live charges additionally require the owner to have entered live credentials in production — that act is the Phase E authorisation; the code never flips itself to live.

## 3. Data model (migration `20261222000006_razorpay_subscriptions.sql`, forward-only)

Existing provider-neutral core kept (`subscriptions`, `payment_ledger` append-only, `payment_events`, `private.apply_payment_event`). Additions:

- `subscriptions`: `mode` (`test|live`), `provider_plan_id`, `idempotency_key` (unique per user, partial), `provider_attached_at`, `checkout_verified_at`; status check gains **`authenticated`** (mandate done, no paid period yet — never grants Premium).
- `payment_events`: gains `event_type`, `detail jsonb` (ids/amounts/status only — no PII, no card data), status gains **`received`** (durable receipt before processing).
- `payment_ledger`: `provider_payment_id` + unique partial index.
- `private.apply_payment_event` extended (same function, same ledger): new kinds `subscription_authenticated`, `subscription_past_due`, `subscription_resumed`, `subscription_ended`; new `p_plan` argument binding every event to the stored `provider_plan_id` (`plan_mismatch` otherwise); `duplicate_invoice` now records `ignored` and returns `duplicate` (replays are not failures).
- New narrow functions (explicit grants only):
  - `public.start_subscription_attempt(idempotency, mode, plan)` → authenticated; advisory-locks the user; one open attempt at a time; idempotent per key.
  - `public.attach_provider_subscription(attempt, provider_sub)` → authenticated owner only; `created → pending`; unique `(provider, provider_subscription_id)`.
  - `public.mark_checkout_verified(attempt)` → authenticated owner; records verification time only (no entitlement).
  - `public.request_subscription_cancel(attempt)` → authenticated owner; sets `cancel_at_period_end` for messaging; provider call is authoritative.
  - `private.receive_payment_event(...)` → worker; durable receipt + dedupe.
  - `private.claim_payment_recon(limit)` / `private.sync_razorpay_state(...)` → worker; reconciliation lease columns on `subscriptions.recon_attempted_at`.
- `public.my_subscription()` → own row for the subscription page (safe columns only).
- `admin_health()` gains payment queue facts: stuck `received` receipts, failed events, abandoned attempts, recon last success.

Entitlement path is unchanged: **only** `apply_payment_event` writes subscription status/ledger; app roles have SELECT-only RLS on those tables.

## 4. Webhook event matrix (only events we map; everything else → ignored)

| Razorpay event | Condition | Applied as | Effect |
|---|---|---|---|
| `subscription.charged` | payment captured, invoice present, amount 49 900, INR, plan matches | `payment_succeeded` | ledger row; period = `current_end`; status `active` |
| `subscription.activated` | payload payment qualifies (captured + invoice + 49 900) | `payment_succeeded` | as above (invoice uniqueness makes a later `charged` a duplicate) |
| `subscription.activated` | no qualifying payment | ignored | reconciliation syncs state |
| `subscription.authenticated` | payload payment qualifies | `payment_succeeded` | first charge included in the auth event |
| `subscription.authenticated` | no captured invoice payment | `subscription_authenticated` | status `authenticated`, **no ledger, no entitlement** |
| `subscription.pending` / `subscription.halted` / `subscription.paused` | — | `subscription_failed`-style: `payment_failed` when payload has failed invoice payment, else `subscription_past_due` | status `past_due`; paid period keeps Premium until it expires (`plan_for`) |
| `subscription.cancelled` | — | `subscription_cancelled` | status `cancelled`, `cancel_at_period_end`; paid period retained by `plan_for` |
| `subscription.resumed` | — | `subscription_resumed` | status `active` only while the paid period is unexpired |
| `subscription.completed` / `subscription.expired` (or provider state `expired`) | — | `subscription_ended` | status `expired` |
| `subscription.updated` | — | ignored | no state change (docs: "no state change") |
| `payment.refunded` (if subscribed) | payment has invoice | `refund_succeeded` | invoice-scoped reversal; other paid periods stand |
| anything else (incl. `invoice.*`, `order.*`) | — | ignored, recorded | never touches state |

Pre-apply gates in the webhook processor (all must pass, else the event is recorded `failed` with a reason and no state change): event id header present; `payload.subscription.id` matches our row; row `mode` = current environment mode; payload `plan_id` = `RAZORPAY_PLAN_ID` = stored `provider_plan_id` (DB-enforced via `p_plan`); amount/currency enforced again in SQL (49 900 INR).

State machine (ours): `created → pending → (authenticated) → active ⇄ past_due → cancelled | expired`; `plan_for` grants Premium only for `active|past_due|cancelled` **with `current_period_end > now()`** — mandate-only, pending, created, expired never grant.

## 5. End-to-end flows

**Checkout (server):** `POST /api/billing/checkout` (same-origin, verified session, rate-limited 5/h/user) → gate check → `start_subscription_attempt` (DB) → server-to-server `POST /v1/subscriptions` (`plan_id`, `total_count=120`, `customer_notify=true`, `notes={ref: attempt uuid}`) → `attach_provider_subscription` → return `{keyId, providerSubscriptionId, amount: 49900, currency: 'INR', attemptId}`. No secrets. Failure leaves the attempt `created` (abandoned attempts visible in admin; recon sweeps them).

**Checkout (browser):** `components/billing/checkout-button.tsx` loads `https://checkout.razorpay.com/v1/checkout.js` **with the request CSP nonce**, opens with `subscription_id`; handler posts `{paymentId, signature}` to `/api/billing/verify`.

**Verify:** takes the provider subscription id from the **server-side attempt** (never the browser), HMAC-SHA256(`paymentId|providerSubId`, key secret), constant-time compare; then server-to-server fetch of the subscription to confirm plan/status; `mark_checkout_verified`. Response: `awaiting_first_charge` (authenticated/pending) or `verified` — **never "Premium active"**; entitlement waits for the paid event.

**Webhook:** raw bytes once (200 KB ceiling) → HMAC-SHA256(raw, webhook secret) constant-time → parse → `receive_payment_event` durable receipt (dedupe on `x-razorpay-event-id`) → map + gate checks → `apply_payment_event` → 2xx. Processing exceptions after durable receipt return 500 (Razorpay retries ≤24 h); permanent mapping failures return 2xx with the recorded reason (no retry storm).

**Reconciliation (cron `GET /api/cron/outbox`, job `razorpay_recon`, own lease):** claims at most 5 subscriptions whose `recon_attempted_at` is >15 min old; for each: fetch subscription + invoices from the API (rate-limited); apply any paid invoice missing from the ledger through `apply_payment_event` with synthetic event id `rzp_recon:<invoice_id>` (invoice uniqueness ⇒ no double credit); `sync_razorpay_state` with provider truth (extends period only — shortening happens solely through refund events); records last success in `worker_runs`. Skips entirely when the payment gate is closed.

**Cancel (user):** `POST /api/billing/cancel` → own active/past_due/authenticated row → provider `cancel … {cancel_at_cycle_end:true}` → `request_subscription_cancel` for immediate UI truth → webhook confirms. No immediate cancel, no refund promise.

**Refunds:** issued by the owner in the Razorpay dashboard (no refund-issuing UI — refund policy is unapproved); `payment.refunded` events or reconciliation record them invoice-scoped.

## 6. Secrets & CSP

- Secrets never leave `lib/server/*`. Checkout receives only key id + provider subscription id + display facts.
- CSP: existing nonce + `strict-dynamic` kept; add `frame-src https://checkout.razorpay.com` and `connect-src https://api.razorpay.com https://checkout.razorpay.com`; the checkout `<script>` tag carries the per-request nonce (under `strict-dynamic`, host allowlists in `script-src` are ignored, so the nonce is the mechanism). Report-only browser verification against real Checkout.js is a staging gate (O-08 follow-up).

## 7. What this plan deliberately does NOT do

- No Orders-as-substitute, no app-side charge scheduler, no second ledger, no client-writable status.
- No live-mode path without owner-entered live credentials + approval ref; no test keys under `APP_ENV=production`.
- No refund/grace/tax promises in UI; no "Payment successful ⇒ Premium" copy.
- No plan creation at checkout time; no PII/secrets in `notes`, logs, `detail`, or events.
