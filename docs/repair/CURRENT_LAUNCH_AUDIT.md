# Current launch audit (2026-12-22, branch `arena/27ce2aac-orindle` from `2a6cbea`)

Recounted from source on this branch. Supersedes older route counts where they differ.

## 1. Route recount (from `find`, not from old docs)

- **Pages: 73** (`app/**/page.tsx`) — public site, account area, 7 legal routes, system/email/checkout status routes, 20 admin routes.
- **API route handlers: 7** before this work order: `/api/{account/export, contact, cron/outbox, health, listings/[id]/images, listings/view, webhooks/resend}`. **After this work order: 11** — adds `/api/billing/{checkout, verify, cancel}` and `/api/webhooks/razorpay`.
- **Server action modules: 5** (`app/actions/{account,admin,auth,security,shared}.ts`).
- Consistency with `ROUTE_INVENTORY.md` / `FINAL_ROUTE_AND_INTERACTION_MATRIX.md`: matrix generated from source at 73 pages (regenerated this session); the new billing/webhook handlers are appended to `ROUTE_INVENTORY.md`'s handler list by this change. `docs/design/PAGE_DESIGN_MANIFEST.md` page specs exist for pricing/subscription/billing/admin payments/admin subscriptions (`PRICING_DESIGN.md`, `SELLER_SUBSCRIPTION_DESIGN.md`, `SELLER_BILLING_DESIGN.md`, `ADMIN_PAYMENTS_DESIGN.md`, `ADMIN_SUBSCRIPTIONS_DESIGN.md`; dashboard_* variants retired with the dashboard) — these receive a checkout-state addendum with this change.

## 2. H-01 … H-20 revalidation (hardening findings, marked fixed)

Re-tested on this branch by the suites below; none reopened by the payment work (payment code adds no new table writes outside `apply_payment_event`, no new client-trusted input, no worker-grant widening beyond the named payment functions):

| Finding | Evidence on this branch |
|---|---|
| H-01 worker role | `tests/db` "permission denied" for worker table access; new payment functions granted by name only |
| H-02 staff AAL2 | DB test + browser MFA journey (13/13 e2e) |
| H-03 expiry duration | `tests/db/hardening.test.ts` |
| H-04 re-review | `tests/db` |
| H-05 streamed body limit | `tests/server.test.ts` (also reused for the webhook ceiling) |
| H-06 trusted proxy/origin | `tests/server.test.ts` |
| H-07 erasure/hold | `tests/db/hardening.test.ts` |
| H-08/H-09 email events | `tests/db` (Resend pattern; Razorpay mirrors it) |
| H-10 invoice-scoped refunds | `tests/db/security.test.ts` payment test |
| H-11 policy versions | `tests/db` |
| H-12 deletion queue | `tests/db` |
| H-13 run lease | `tests/db` (`begin_run`) |
| H-14 email change | browser journey 11 |
| H-15 categories | `tests/db` |
| H-16 sponsored separation | browser journey 6 |
| H-17 featured lookup | code + load smoke |
| H-18 grievance ceilings | `tests/db` (48 h / 30 d) |
| H-19 CI pins/scan/migration check | CI runs `51097827070`, `51101479371`, `51106016968`, `51108445922` all green |
| H-20 sponsored empty state | browser journey 6 |

Regression command set for this audit: `npm run typecheck && npm run lint && npm test && npm run test:db && npm run build && npm run test:e2e && node tests/load/smoke.mjs && npm audit` — **all run green on this branch after the payment work** (typecheck ✓, lint 0 errors/4 pre-existing warnings, unit 22/22, database 36/36, build ✓, e2e 13/13, load 0 errors in 2,400 requests, audit 0, migration check append-only vs `2a6cbea`). Details in `RELEASE_EVIDENCE.md`.

## 3. O-01 … O-10 revalidation (open findings)

| Finding | Status on this branch | Evidence / next action |
|---|---|---|
| O-01 seller/goods disclosure | **OPEN — blocker** | Gazette + PIB re-read 2026-12-22 (`RAZORPAY_INTEGRATION_RESEARCH.md` I2/I3). Whether classifieds sellers are in scope is counsel's call. No fields invented. |
| O-02 policies/operator | **OPEN — blocker** | Policy text still draft; operator/grievance env vars blank. Razorpay live activation additionally requires the six policy pages (research R10). |
| O-03 NCH + dark patterns | **OPEN — blocker** | PIB confirms mandatory NCH convergence + yearly self-audit certificate from 1 Jan 2027. Owner action. |
| O-04 hosted verification | **OPEN — blocked (connectors off)** | supabase/vercel connectors remain off; nothing hosted was verified this session. |
| O-05 payments | **IN PROGRESS by this work order** | Code-complete behind the fail-closed gate; still blocked on written Razorpay approval, Test-Mode account, staging verification. Not "fixed" until those exist. |
| O-06 staff MFA recovery | **OPEN** | Runbook exists (owner removes factor in Supabase Auth); provider-operation verification pending hosted project. |
| O-07 service_role broad grants | **OPEN — needs hosted project** | Unchanged this session; payment path uses `orindle_worker`, not service_role. |
| O-08 CSP | **PARTIAL → advanced** | CSP with per-request nonce + `strict-dynamic` already shipped in middleware (the finding text "No CSP header" was stale at the hardening pass). This work order extends `frame-src`/`connect-src` for Razorpay Checkout and nonce-loads checkout.js. Browser verification against real Checkout.js remains a staging gate; no report-only run possible without a Test-Mode account. |
| O-09 partial route tests | **OPEN** | Account export/auth-confirm gaps unchanged; billing routes gain unit/DB coverage this session, e2e coverage for the gate-closed state added. |
| O-10 unimplemented secondary features | **OPEN — decision needed** | No page promises automatic prior-price display, avatars or CMS (grep-verified at hardening). Owner decides offer/don't-offer; 30-day prior-price rule applies if price-drop claims appear. |

## 4. Verdict

Code and local evidence can progress (this work order); **launch certification cannot**. Blockers unchanged in kind: O-01/02/03 (owner/counsel, 1 Jan 2027 deadline), O-04 (hosted services), O-05's external half (Razorpay written approval + Test Mode + staging), accountant GST decision, manual accessibility.

**Final status label for this work order: ENGINEERING COMPLETE — EXTERNAL GATES BLOCKED.** All local suites listed above pass on this branch; "production ready" is never claimed. The payments gate stays closed until `RAZORPAY_APPROVAL_REF` records the written approval in a production environment (D-55), and no provider API has been contacted from this workspace.
