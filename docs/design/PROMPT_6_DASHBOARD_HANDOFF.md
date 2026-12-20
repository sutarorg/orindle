# Prompt 6 handoff — dashboard integration contract (proposed, not implemented)

## Boundary and current state

Stage 3 adds dashboard presentation only. There is no connected Supabase project, authenticated session, dashboard API, data source, payment provider, private image store, messaging channel, support ticket system or analytics pipeline. `middleware.ts` is not an authorization boundary. The dashboard routes are reachable as public preview surfaces and only carry `noindex,nofollow,noarchive` metadata. Do not describe them as authenticated or private in a security sense until Prompt 6 provides server enforcement.

The route/component layer must consume authenticated server results only. UI state, query parameters, route IDs, disabled controls and `noindex` do not protect data or mutate records.

## Proposed server-side data access boundary

Create a server-only Data Access Layer (DAL), called from protected Server Components/Route Handlers/Server Actions. For every operation:

1. Resolve the current session on the server and fail closed if absent, invalid, expired or revoked.
2. Derive account/user ID from the verified session, never from request body, URL, cookie value supplied by client code, or hidden form field.
3. Authorize each record and operation on the server. Apply database grants and RLS; use owner-scoped predicates even where RLS exists. Never expose service-role keys in browser bundles.
4. Validate and normalize all input server-side; impose rate limits, idempotency for retryable mutations and audit where material.
5. Return minimal typed DTOs, not raw database rows, auth objects, payment tokens, private storage paths or provider errors.
6. Distinguish authentication failure, permission denial, not-found, validation failure, transient unavailable, successful empty result and partial data. Avoid leaking whether another owner's ID exists.

Suggested namespace (all endpoints proposed; none exists today):

| Method + path | Purpose / minimum DTO | Authorization and state notes |
|---|---|---|
| `GET /api/dashboard/summary` | Only known aggregate counts and freshness timestamps | Authenticated owner; omit a metric if its source is absent; do not synthesize zero. |
| `GET /api/dashboard/listings?status=&cursor=` | `id`, title, status, updatedAt, category label and safe thumbnail URL | Owner scope; status allowlist; cursor pagination; stable sort; explicit empty vs unavailable. |
| `POST /api/dashboard/listings` | Create a draft from validated listing fields | Owner from session; quota rechecked transactionally; server returns persisted state only. |
| `GET/PATCH /api/dashboard/listings/{id}` | Owner-safe listing projection/edit | Verify ownership before fields/actions; allowlist status transitions; safe not-found/forbidden behavior. |
| `POST /api/dashboard/listings/{id}/publish` (proposed) | Request listing review/publication | Revalidate content, quota and moderation state; no publish success until durable server response. |
| Private Storage upload/read/delete | Listing photos | Define bucket visibility; RLS/path ownership, MIME/size limits, signed URLs, malware/content policy; no client service key. |
| `GET/DELETE /api/dashboard/favourites` | Saved listing references and removal | Owner scope and public-listing visibility recheck; not fabricated. |
| `GET /api/dashboard/conversations`, `POST /api/dashboard/conversations/{id}/messages` | Participant-safe conversation summaries and message send | Verify participant access; anti-abuse, block/report, rate limits, retention and notification policy first. |
| `GET /api/dashboard/analytics?from=&to=` | Metric value, definition, unit, time window, freshness | Owner-scoped event aggregation; define timezone, event semantics, retention, partial/late data. |
| `GET /api/dashboard/subscription` | Plan, verified status, effective dates, provider-independent state | Subscription state changes only from verified provider events or server-authorized operations; UI cannot activate. |
| `POST /api/dashboard/subscription/checkout` (proposed) | Initiate eligible provider checkout | Provider eligibility/approval, legal terms, mandate lifecycle and authenticated callback/webhook verification first. Never trust browser redirect as payment. |
| `POST /api/dashboard/subscription/cancellation` (proposed) | Request/confirm cancellation | Exact notice, effective date, access end, renewal and reversal terms need approved policy/provider support; easy discoverable exit. |
| `GET /api/dashboard/billing` | Owner-scoped ledger/receipt DTO | Do not expose card credentials; amounts/currency/date from verified provider ledger; signed short-lived receipt links only. |
| `GET/PATCH /api/dashboard/profile` | Minimal public/private profile and allowed edits | Re-authenticate sensitive changes; verify email/phone; privacy and public-field policy. Never infer verification. |
| `GET/PATCH /api/dashboard/preferences` | Explicit notification/privacy preferences | Owner scope and audit where required; report unsupported channels. |
| `GET/PATCH /api/dashboard/notifications` | Notification summary/list/read state | Owner scope, idempotent read changes; unread badge only from confirmed data. |
| `GET/POST /api/dashboard/support-cases` | Case status and support request | Select provider/storage, retention, abuse controls, support hours/SLA and escalation before promising service. |
| `POST /api/dashboard/deactivation-request` (proposed) | Request lifecycle change; not immediate deletion by default | No activation until identity check, retained/deleted data map, listing effects, recovery window, legal retention, support path, idempotency and precise confirmation are agreed. |

These are design proposals for backend review, not commitments that routes, schemas or specific HTTP transport exist.

## Required state model in UI

For each query, model one discriminated state rather than mapping all failures to an empty array:

- `loading`: initial request; optional skeleton only after layout is known.
- `ready`: verified authorized DTOs and freshness; values have units and date range.
- `empty`: successful authorized response with zero records, explicitly confirmed by service.
- `partial`: some fields/source unavailable; list exactly what is missing and show freshness.
- `unavailable`: integration not configured/temporarily unavailable; do not imply no activity.
- `error`: safe recoverable service failure and retry path where supported; never show stack/provider detail.
- `unauthenticated`: server routes to sign-in with safe local return path, once auth is real.
- `forbidden`: no permission, no private record disclosure; user can safely return.
- `notFound`: requested resource unavailable, without confirming cross-owner existence.
- `validationError`: field-associated explanation, retain safe user input where appropriate.
- Mutation: show pending only after request begins; success only after durable response; retry-safe idempotency; failure preserves state and does not claim change.

The current Stage 3 implementation uses only explicit `unavailable` presentation for missing services and a local non-submitting form. No API calls or fabricated success states occur.

## Listing and plan rules

- Statuses to represent: Draft, Pending review, Active, Paused, Rejected, Expired, Removed. Server owns transitions and authorization.
- Active caps (Free 10 / Premium 30) are informative until an atomic server-side quota check exists. Five photos per listing for both tiers. Client values cannot enforce quotas.
- Contracted plan prices are Free ₹0, Premium ₹499/month; no checkout or activation is present. Premium does not guarantee a sale or enquiry. No completed-sale commission.
- Payment provider eligibility, exact term/renewal/cancellation/refund/tax/grace rules, mandate registration/revocation, receipts, charge disputes and India-specific legal/provider review are blockers. Consult the RBI Digital Payments—E-mandate Framework, 2026 and qualified counsel/provider; do not turn research into legal advice.

## Security, privacy and accessibility test gate

Before connecting data, test anonymous/authenticated/other-owner allow and deny cases for every operation; RLS and grants; object storage paths and signed URLs; session expiry/revocation; CSRF/origin policy for mutations; injection/validation; rate limits; replay/idempotency; safe logs/errors; no secret leakage in generated client bundles; noindex remains but is not considered access control. Validate keyboard/menu focus, small viewport reflow, form errors, announced dynamic state, contrast, target sizes, reduced motion and screen-reader reading order. Run all requested viewport visual checks and document evidence.

## Dependencies and exit criteria

1. Supabase project/configuration and reviewed auth/session lifecycle; server-side protected routing.
2. Approved schema, RLS and grants with automated positive/negative ownership tests.
3. Typed DAL/API schemas and UI state mapping; safe session-aware return navigation.
4. Listing moderation/status workflow, transactional cap enforcement and private image storage policy.
5. Product-approved contracts for messaging, analytics events, notifications, support SLA, profile visibility and deactivation/retention.
6. Eligible payment provider and approved terms; verified webhook and ledger; accessible cancellation and payment dispute path.
7. Security, accessibility, responsive browser, end-to-end and production deployment validation.

Until each applies, retain honest unavailable states. Completing Prompt 6 still requires explicit production and launch review; Stage 3 by itself is not an authenticated product or launch-ready service.
