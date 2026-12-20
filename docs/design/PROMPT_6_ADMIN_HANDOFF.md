# Prompt 6 Handoff — ORINDLE Staff Operations Integration

**Status:** Stage 4 frontend-only preview. Not authenticated, not authorized, not launch-ready. There is no confirmed staff identity provider, staff session, admin API, database schema, payment-provider integration, content CMS, or operational health probe. Do not treat this frontend, its navigation, route paths, hidden controls, `robots` metadata, or TypeScript contracts as security controls or evidence of live behavior.

## Stage 4 deliverables and hard boundaries

- Twenty requested route pages and a shared responsive staff shell are present as a visual/interaction scaffold.
- Every page truthfully reports that access/data is unavailable. No operational data, staff identity, empty result, success, or healthy system result is fabricated.
- All mutations are absent. Any example action controls are visibly disabled and explain why.
- `lib/admin-contracts.ts` defines **proposed** typed read/action DTOs and discriminated resource/result states. It is not a deployed API specification and no client code calls it.
- `lib/admin-pages.ts` defines route/page presentation metadata and proposed read capabilities only.
- No client-side navigation visibility is authorization. No private page/API access is protected by this stage.
- Existing public, auth and seller dashboard behavior must remain intact. `/admin` is a distinct staff surface, not the seller `/dashboard`.

## Required Prompt 6 integration sequence

### 1. Resolve platform decisions before implementation

Document, review and obtain approval for: authoritative staff identity/session provider; staff provisioning/deprovisioning and recovery; storage/database and server framework; moderation policies, evidence and appeals; contact/support persistence and communication providers; content/CMS ownership; SEO inventory freshness; billing provider and webhook verification; incident/retention requirements; privacy notices and applicable Indian legal/regulatory duties. These are currently unresolved; do not infer providers, policy thresholds, SLAs or compliance status.

### 2. Staff identities, roles and capability matrix

Define server-issued roles/capabilities with least privilege, scoped assignment, prompt revocation/expiry, and a documented break-glass process. The role names in `lib/admin-contracts.ts` (`support`, `moderator`, `catalogue-manager`, `billing-operator`, `content-editor`, `analyst`, `administrator`) are illustrative candidates only, not existing ORINDLE roles. Approve a capability × resource × action matrix and separate high-impact duties (e.g. refund, account suspension, global settings, role grant). Do not authorize by client role strings, navigation state or user-editable claims. Require MFA/step-up confirmation for high-risk operations if the chosen identity platform and risk policy support it.

Candidate capabilities are enumerated in `AdminCapability`. Review, narrow, split or remove these with product/security owners before use. Derive authorization from verified server-side session state and current staff grants, deny by default, and scope every record query to tenant/organizational/product boundaries that actually exist.

### 3. Server-side authorization and data boundary

Implement a server-only data-access layer. On **every read and mutation**: validate session, verify current capability, apply record-level scope, minimize/allowlist DTO fields, and return explicit unauthenticated, forbidden, not-found, unavailable, partial or ready state. Never rely on route middleware or UI controls alone. For Next.js, follow its current auth/data-security guidance and use an approved, maintained authentication integration rather than inventing one. If Supabase is selected, evaluate RLS per exposed table, restrict grants, keep service-role credentials server-only, and test both deny and allow paths. Do not add secrets to `NEXT_PUBLIC_*`, components, client bundles, logs, test fixtures or docs.

Suggested read shapes are typed in `lib/admin-contracts.ts`: cursor-based `AdminListQuery`; resource states that keep confirmed-empty distinct from failure and permission denial; minimal records for listings, users, reports, categories, subscriptions/payments, support, contact delivery, audit and system probes. Field sets are proposals only. Conduct a privacy/security review; prefer opaque IDs and role-specific projections, redact contact and payment details, never return credentials, access tokens, full payment instrument data, provider signing secrets or unnecessary personal data.

### 4. Suggested API contract (proposed; negotiate exact routes/transport)

Prefer server actions/route handlers that call a shared server-only domain service, or a separately governed internal API; do not let browser code call an untrusted provider directly. Suggested semantics:

- `GET /api/admin/overview`: capability-scoped summaries, each with source and `asOf`; no count unless query is authorized, successful and definition documented.
- `GET /api/admin/listings`, `/listings/{id}`, `/listings/pending`, `/listings/reported`, `/listings/removed`; `GET /users`, `/users/{id}`, `/categories`, `/subscriptions`, `/payments`, `/featured`, `/reports`, `/support`, `/contact-messages`, `/content`, `/seo-pages`, `/settings`, `/audit-logs`, `/system-health`. Search/filter/sort/cursor are validated and allowlisted server-side; enforce maximum page sizes and query budgets.
- Mutations only after capability/policy approval: listing review/remove/restore; user suspend/reactivate; category/content/SEO/settings update; manual featured placement if product permits; report resolution; support assignment/reply; contact delivery retry; payment refund via verified provider; subscription changes only through provider-supported lifecycle; no direct browser billing truth.
- Require anti-CSRF/origin protections appropriate to chosen session model; validate schemas, size, format, reason and policy version server-side; rate-limit; idempotency keys for retriable mutations; concurrency via record version/ETag or database compare-and-swap; return typed validation, conflict, forbidden and unavailable responses. Never retry an ambiguous financial or messaging operation blindly.
- Record stable correlation/request ID and explicit outcome. Do not expose internal stack traces/provider payloads to clients.

These path examples are proposed only, not existing endpoints.

### 5. Moderation: reason, evidence, notice and appeal

Approve policy taxonomy and proportional severity. Keep allegation distinct from verified violation; give reviewers content context and relevant history but minimize reporter identity. Require a structured policy-grounded reason for adverse decisions. Preserve decision actor, time, policy version and evidence reference; retain immutable/append-only history with bounded, access-controlled evidence retention. Notify affected users promptly with specific rule/reason, action scope and appeal/support path, subject to documented lawful exceptions. Provide meaningful appeal review by a reviewer not responsible for the initial decision, with status, additional evidence and reasoned outcome. Support local language/cultural context with a resourcing plan rather than assumed coverage. No action unless the signed-in staff capability, record version and server policy permit it.

### 6. Billing, subscriptions and featured placement

Preserve product terms: ORINDLE is an India-first direct classifieds marketplace; there is no sale commission. Free is ₹0. Premium is ₹499/month and activates only after verified payment. Do not infer a billing provider, payment state from client return URLs, subscription auto-renew/cancel behavior or refund eligibility. Confirm provider and webhook signature/event handling, idempotency, reconciliation, disputes, refund permission/dual-control policy and ledger source. Keep payment secrets and instrument data server-only. Any featured placement must be backed by verified entitlement, explicit placement period, active listing state and user-visible disclosure; any manual grant needs separate capability, reason, duration, audit and cancellation semantics.

### 7. Support, contact messages and user privacy

Prove persistence before presenting a contact item as received. Track email transport state separately from message persistence; “queued”, “accepted”, “delivered”, “bounced” and “failed” must use provider-confirmed definitions. A retry must be idempotent or deduplicated, rate-limited, authorized and audited. Restrict contact/support content to staff purpose; redact sensitive values in list views and logs. Define retention, deletion/hold, export, access logging, assignment, reply and delivery-failure behavior before enabling UI actions.

### 8. SEO and content publication

Admin pages remain `noindex` as a crawler directive, not access control. Public city/category landing pages can be indexed only with genuinely useful distinct content, canonical/duplicate policy, crawlable routes, accurate live inventory, explicit stale-data fallback and verified sitemap rules. Do not generate thin or false local inventory pages. For editorial CMS, define draft/review/publish roles, revision history, preview, rollback and sanitization. Keep content mutations versioned and audited.

### 9. Auditability and systems health

Use append-only/tamper-evident audit storage appropriate to risk. Capture actor ID and verified role/capability context, action, target, timestamp, before/after diff or safe changed-field summary, policy/reason, result, request/correlation ID and relevant approval. Never log secrets, tokens, payment instrument data or unnecessary message body. Set retention, access and export controls. Audit both denied high-risk attempts and successful privileged changes according to approved policy.

Health statuses require independent real probes with explicit timeout, last-checked time, source, freshness and incident reference. Distinguish `unknown`, `not-configured`, `degraded`, `healthy`; healthy only after successful current probe. Protect detailed internal topology and diagnostics from broad staff exposure. Add alert ownership and incident response before a status board is described as operational monitoring.

### 10. Required states, tests and launch gates

Test signed-out, expired/revoked session, each role/capability allow and deny, record-scope deny, inaccessible/nonexistent record distinctions as approved, empty successful query, stale/partial response, timeout, provider outage, validation errors, conflict/concurrent mutation, retry/idempotency, audit failure, and recoverable incident. Use synthetic test data only in isolated test environments; never ship it as app content. Add authorization integration tests and database/RLS policy tests, audit assertions, provider webhook signature/idempotency tests, privacy/redaction tests, and browser tests on every requested viewport.

Run axe or equivalent plus manual keyboard and screen-reader checks for navigation, disclosures, filters/tables, dialogs, live updates and focus restoration. Meet WCAG 2.2 AA as a target; do not claim conformance until audited. Test production build and routes, responsive layouts at 1440×900, 1280×800, 1024×768, 768×1024, 390×844 and 360×800; also test zoom/reflow, reduced motion and high contrast. Stage 4 has not completed browser visual or accessibility QA.

**Launch blocker:** do not display operational records or enable mutations until staff identity, server-side authorization, data minimization, audit and required provider integrations are configured, independently tested and reviewed. A hidden link, private route, `noindex`, disabled button or frontend permission check is not a security boundary.
