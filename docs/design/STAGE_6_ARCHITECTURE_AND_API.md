# ORINDLE Stage 6 — Proposed backend architecture and API contract

**Status: implementation plan / security contract, not evidence of a deployed backend.** This plan extends the existing Next.js App Router application as a modular monolith. It does not add a separate repository or claim any service has been provisioned.

## Boundaries

- **Web / BFF:** Next.js 15 App Router pages, Route Handlers and Server Actions. Every handler/action is a public, untrusted entry point. Parse and validate input, verify identity and current authorization, apply rate limits, and return minimal safe DTOs.
- **Identity and persistence:** Supabase Auth + PostgreSQL + Storage, once the project is configured. Cookie-aware SSR client for user-scoped calls. RLS and explicit grants are defense in depth. Never use an elevated key for ordinary user reads; keep any privileged client in `server-only` code and restrict its use to narrowly justified services.
- **Domain modules:** `auth`, `listings`, `media`, `contact`, `notifications`, `billing`, `admin`, `audit`, `seo`. Each owns schemas, policies, state transitions and DTO mapping. Routes are thin adapters; UI components do not query privileged data.
- **External adapters:** Resend behind an email port; payment behind `PaymentGateway` interface with no active adapter by default. Provider webhooks enter through isolated verified routes and durable event inboxes.
- **Operational isolation:** development, preview and production use separate project IDs, API keys, webhook endpoints, sender configuration and data. Never point preview at production data.

## Identity and authorization

1. Derive the principal from a server-verified Supabase Auth identity, not a body/header/client role or an untrusted cookie value.
2. Re-check active account state and required capability inside every DAL operation. Middleware may refresh/redirect but is not the security boundary.
3. Owner scope is always part of queries and also enforced by RLS. Admin access comes from a server-controlled staff capability table or equivalent reviewed source; user-editable metadata is never authoritative.
4. DTOs are allowlisted. Do not return email, private contact details, provider references, object keys or internal moderation notes unless the operation explicitly needs them.
5. Mutations use schema validation, rate limiting, anti-CSRF/origin protections suitable for the cookie model, concurrency controls and idempotency where retries are possible.
6. Log request/correlation IDs and safe outcome codes. Never log passwords, tokens, webhook secrets, raw payment instruments or unnecessary message bodies.

## Proposed API inventory

These are versionless same-origin route suggestions, not routes currently implemented. `401`/`403`/`404`/`409`/`422`/`429`/`503` semantics should be normalized in a shared response layer; error bodies must not reveal another user's record existence. List endpoints require bounded cursor pagination and allowlisted filters.

| Method and path | Auth / capability | Contract and important rules |
|---|---|---|
| `POST /api/auth/signup` | Public, rate limited | Zod-validated email/password/profile fields; Supabase Auth signup; generic response to avoid account enumeration; no claim of verification until callback confirms it. |
| `POST /api/auth/login` | Public, rate limited | Provider-verified credentials; generic credential error; account-state checks and safe same-origin redirect. |
| `POST /api/auth/logout` | Authenticated | Revoke server session and clear cookies; handle already-expired session idempotently. |
| `POST /api/auth/password-reset` | Public, rate limited | Generic acknowledgement; provider email only after durable request; no account-existence disclosure. |
| `GET /api/listings` | Public | Only published, active listing projection; query schema + strict page-size and sort allowlist; never expose seller private fields. |
| `GET /api/listings/{slug}` | Public | Public fields of active/published listing only; unavailable otherwise. |
| `POST /api/dashboard/listings` | Authenticated seller | Create draft; owner from verified principal; validate taxonomy and currency/paise; photos reference actual owned storage objects. |
| `PATCH /api/dashboard/listings/{id}` | Listing owner | Owner-scoped update, version check, mutable-field allowlist; status is not client-writable. |
| `POST /api/dashboard/listings/{id}/publish` | Owner + valid account | Server revalidates content and quota; atomic transaction; moderation state remains server controlled. |
| `POST /api/storage/listing-upload` | Authenticated seller | Short-lived upload authorization only after owner/listing check; private bucket; validate count, size, MIME/signature, dimensions and ownership; max five images/listing. |
| `DELETE /api/dashboard/listings/{id}/photos/{photoId}` | Listing owner | Verify database relation and storage owner; object deletion and DB state handled safely/retryably. |
| `GET /api/dashboard/summary` | Authenticated owner | Only real, authorized aggregate values with source/as-of; omit unavailable metrics instead of fabricating zero. |
| `GET /api/dashboard/listings` | Authenticated owner | Cursor-paged owner records; explicit successful empty vs unavailable. |
| `GET /api/dashboard/favourites` / `PUT` / `DELETE` | Authenticated owner | Owner-only save/unsave; target must be public; idempotent unique constraint. |
| `POST /api/contact` | Public, rate limited | Validate payload, abuse controls, persist first; return accepted only after durable persistence; email delivery status is separate. Existing handler correctly returns 503 until this exists. |
| `POST /api/webhooks/resend` | Verified provider signature | Verify raw-body signature/timestamp; persist event ID before apply; idempotent delivery/bounce state transition; replay-safe. |
| `GET /api/dashboard/subscription` | Authenticated owner | Read server ledger only; show plan/status/period/freshness and cancellation data only when confirmed. |
| `POST /api/dashboard/subscription/checkout` | Authenticated owner + provider eligibility enabled | Disabled by default. Create provider session idempotently; exact amount/currency/server account reference; do not grant Premium. |
| `POST /api/webhooks/payments/{provider}` | Signature-verified adapter | Persist provider event uniquely before processing; verify amount, currency, reference and account; reconcile transitions; grant/revoke entitlement transactionally. |
| `POST /api/dashboard/subscription/cancel` | Authenticated owner | Disabled until approved policy/provider semantics exist; idempotent request, server-confirmed effective date and accessible recovery path. |
| `GET /api/dashboard/billing` | Authenticated owner | Verified transaction ledger only; INR paise converted for display; no card/bank secrets. |
| `/api/admin/**` | Authenticated staff + per-action capability | No access until staff identity, MFA/step-up policy, capability matrix, audit persistence and RLS reviewed. Each mutation requires reason/version and actual audit entry. |

## State model

Every query distinguishes `ready`, `empty` (only confirmed success), `partial`, `unavailable`, `unauthenticated`, `forbidden`, `notFound`, `validationError`, and safe `error`. Mutations report `pending` only while in flight, and success only after the durable operation completes. Email persistence state and transport state are orthogonal: `persisted` does not mean `sent`; provider acceptance does not mean `delivered`. Checkout redirect state is not payment state.

## Atomic quota and money

- Free allows at most 10 active listings; Premium at most 30; up to five actual images for either plan. These rules must be enforced in a transaction or Postgres RPC with a per-owner lock/serializable invariant—not by a client pre-check.
- Premium is active only from verified, reconciled provider facts. Stale/unknown provider state fails closed to the current verified entitlement and is surfaced as unavailable/reconciliation-required, not silently upgraded.
- Prices are integer paise. Premium contract price is ₹499/month (= 49,900 paise). Currency is explicit `INR`. No JS `number` is used for ledger arithmetic; display formatting converts from integer paise at the boundary.
- No commission on completed classifieds transactions. This system does not take buyer/seller sale payment or hold/split sale funds.

## RLS, Storage and audit

- Every table in `public` must have RLS enabled and explicit grants reviewed; public access is limited to approved published listing projection. Authenticated users read/mutate only owned records. Private contact, payment, auth-link, email-event and audit tables are not client-readable.
- Never assume RLS alone secures views, functions, buckets or service-role requests. Review `SECURITY DEFINER` functions, search paths and EXECUTE grants. Avoid exposing raw base tables through the Data API if a view/service is needed.
- Storage bucket remains private unless a reviewed use case proves public listing-image delivery acceptable. Path prefixes alone are insufficient; verify relation to an owner-owned listing, enforce image count and cleanup orphaned objects.
- Admin actions are append-audited with actor, capability, action, target, timestamp, reason, correlation ID and safe changed-field summary. Audit data is not mutable by staff UI.

## API documentation and integration readiness

Before any endpoint is enabled, publish OpenAPI/contract schemas with request/response examples, auth/capability, validation, error states, rate limits, idempotency, retention and PII classification. Add integration tests against an isolated Supabase project with two real test identities and explicit deny cases. As no project, secrets, provider account or staging environment is available here, all those remain blockers; the above is a proposed contract only.
