# Prompt 6 handoff — legal and system frontend dependencies

## What Prompt 5 delivered
- Legal/policy route shells: `/terms`, `/privacy`, `/cookies`, `/refund-policy`, `/prohibited-items`, `/community-guidelines`, `/grievance`.
- Recovery/status surfaces: `/unauthorized`, `/session-expired`, `/maintenance`, `/listing-unavailable`, `/rate-limited`, `/checkout/success`, `/checkout/pending`, `/checkout/failed`, `/email/verification-sent`, `/email/verified`, `/email/expired`, `/email/failed`, plus root `app/error.tsx` and `app/global-error.tsx` boundaries.
- Every new public route above has its own 18-part design spec under `docs/design/pages/`. Existing Help, Safety, Contact, Not Found and Auth Error specs are extended in place.
- Policy UI is explicitly unavailable and noindex; it does not publish a contract, privacy notice, cookie list, refund rule, prohibited-items policy, community standard or grievance commitment.
- System pages only state what this frontend cannot verify. Payment “success” does not claim payment, subscription activation or receipt. Email pages do not claim send/delivery/verification. Listing, maintenance, session and rate-limit pages make no backend status determination.

## Prompt 6 integration and owner work required

1. **Legal review gate:** complete `docs/design/LEGAL_PUBLICATION_BLOCKERS.md`; obtain exact entity/business-role, geography, support/grievance, data, retention, processor, cookie/vendor, moderation and subscription/refund facts; engage qualified counsel for applicable law and exact copy. No legal advice or applicability determination is made here.
2. **Account/session service:** implement server-side authentication, session expiry/revocation and authorization. Never treat `/unauthorized` UI, middleware route hiding or metadata as access control. Provide safe, non-enumerating lifecycle codes to status UI.
3. **Listings:** supply server-authoritative public listing status/removal/expiry and safe detail query. Define rate-limit policy and retry-after response server-side; do not rely on a static route to enforce limits.
4. **Payment:** choose and configure a provider; verify signed callbacks/webhooks on server, handle idempotency, pending/failure/finality, retries, reconciliation and subscription entitlement activation. A client return URL is not proof. Define cancellation/refund/renewal/mandate/tax terms with owner and counsel. Preserve no sale commission and existing ₹499/month plan only if current product confirms.
5. **Email:** configure provider and token-safe verification/recovery events, expiry, replay protection, enumeration protection, throttling and auditable delivery outcomes. Never render/log tokens or claim delivery on client redirect.
6. **Service health/errors:** define reliable monitored status source and incident policy before displaying maintenance/availability claims. Keep user-facing fallback free of exception details and secrets.
7. **Contact/grievance:** current `/api/contact` returns 503; no delivery occurs. Implement persistence and email delivery with separate accepted/queued/sent/failed states, retention/access controls, verified recipient/channel and counsel-approved grievance process. The form must never say success unless server confirms the described stage.
8. **Indexing/release:** keep unavailable legal text noindex/excluded from sitemap. After approval, update metadata, canonical, sitemap and internal footer links intentionally. Validate applicable laws and truthful live product behavior before publishing.

## Security and quality checks for Prompt 6
- Server-side authz on every sensitive read/write and database/storage policy allow/deny tests.
- Payment webhook signature, replay/idempotency and entitlement reconciliation tests.
- Email token secrecy, expiry/replay and account-enumeration tests.
- Contact persistence vs delivery outcome tests and verified retention/deletion policy.
- No secrets, raw errors, provider tokens, PII leakage or unverified success in browser output/logs.
- Test the six required viewports (1440×900, 1280×800, 1024×768, 768×1024, 390×844, 360×800), keyboard/screen-reader, reduced motion, and current WCAG target; report results rather than asserting conformance without evidence.
- Do not declare launch readiness until legal, security, backend, operations, QA and owner review gates are complete.
