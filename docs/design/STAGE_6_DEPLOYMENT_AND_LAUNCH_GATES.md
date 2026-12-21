# Stage 6 — Deployment, rollback and launch gates

**Current status: blocked; no staging service, database, provider account, deployment connection, or credentials were supplied. This is a runbook and evidence checklist, not a deployment record.**

## Environment and secret handling

- Maintain separate development, preview/staging and production projects for Supabase, email provider, payment provider, storage, and hosting. Never load production user data into preview.
- Store secrets in the deployment platform's encrypted environment-variable facility, scoped by environment and least privilege. `.env.example` is names-only documentation. Do not commit `.env.local` or credentials in test fixtures.
- Only Supabase URL and publishable key may be public. Supabase service-role/secret key, Resend API/webhook secrets and any future provider secret are server-only. Verify production client bundles for accidental inclusion.
- Preview and production callback URLs, cookie domains, CORS/origin rules, email sender domains and webhook secrets must be separately registered and tested.
- Set canonical public site origin explicitly; do not infer it from untrusted `Host`/forwarded headers for email links, redirects or canonical URLs.
- Configure backups, recovery point/objective, retention and incident owner before using real personal or payment-related records. No values or commitments are assumed by this runbook.

## Safe deployment sequence

1. **Review:** merge approved schema/API/security design; inspect diff, dependency changes, secrets scan, threat model, migrations, and owner/counsel/provider approval records.
2. **Isolated staging:** provision a fresh staging Supabase project; apply forward-only migrations through CI; verify migration history; run policy tests and clean reset from zero. Do not link production during development.
3. **Configuration:** add environment-scoped keys only after service ownership and access review. Verify auth redirect allowlists, cookie flags, email sender, webhook signature, rate-limit store, storage limits, and logs in staging.
4. **Integration tests:** two distinct user identities (A/B), anonymous requests, staff identity, provider sandbox events, real test mailbox and actual object storage. Assert deny-path privacy as heavily as allow paths.
5. **Release candidate:** deploy staging build; review migration diff and rollback/recovery plan; smoke all routes, API errors, action states, and responsive/browser accessibility evidence. No success banner unless durable response exists.
6. **Production approval:** record named accountable operator, provider eligibility approvals, legal review for publication, production migration/back-up plan and rollback decision. Do not activate payment or public listing mutation by feature flag until verification passes.
7. **Observe:** monitor service from an actual configured health source with freshness and alert owner. Watch error rates, auth/session failures, webhook lag/replays, email bounces, quota conflicts and storage failures without exposing PII.

## Migration policy and rollback

- Migrations are forward-only, reviewed and repeatable from clean install. Never edit a migration already applied to shared staging/production. Avoid destructive changes in the same release as schema replacement.
- Before production apply: backup/restore rehearsal and verify current schema/migration history against repository. If remote history/schema differs, stop and reconcile; do not blindly `db push`.
- Prefer expand → deploy compatible code → backfill → verify → contract. Document lock duration, table size assumptions, indexes, concurrent-write behavior and expected impact.
- Rollback means redeploying the previous compatible application and applying a reviewed compensating migration where safe; do not automatically drop user data or reverse irreversible provider actions. If a data migration is irreversible, explicitly define restore/reconciliation procedure before release.
- Record migration ID, start/end, result, operator, backup identifier, verification output and decision. No migration has been executed for Stage 6 in this workspace.

## Staging evidence required before launch review

| Gate | Evidence required | Current result |
|---|---|---|
| Supabase clean install | CLI/database version, clean reset, all migrations applied, schema diff reviewed | **Blocked:** Supabase CLI, Docker and Postgres unavailable; no project configured. |
| RLS/grants | Automated anonymous + User A + User B allow/deny across every table/view/RPC; service-role use audit | **Not run:** no schema/project/policy test environment. |
| Authentication | Signup, email verification, login, reset, callback allowlist, sign-out, expiry/revocation, account enumeration checks, session cookie/cache isolation | **Not run:** auth remains frontend-only; no Supabase credentials. |
| Listings/lifecycle | Draft/edit/publish/pause/remove/moderation states; concurrent Free cap 10/Premium cap 30; race/replay tests; no unauthorized owner access | **Not run:** no backend or database. |
| Storage | Actual image uploads; five-per-listing limit under concurrency; max size, MIME + file signature, ownership, private/public decision, signed URL expiry, deletion/orphan cleanup | **Not run:** no bucket or project. |
| Contact/email | Durable contact persistence; provider accepted/delivered/bounced/rejected distinctions; signature verification, duplicate/replay, retries, rate limits, actual mailbox receipt | **Blocked:** no Resend account/domain/key, mailbox test, or endpoint deployment. Existing contact API remains explicit 503. |
| Admin | Staff authentication/MFA policy; capability matrix allow/deny; owner isolation; actual immutable audit event for every mutation and denied high-risk action | **Not run:** admin is presentation only; no staff service/data. |
| Payment | Written provider eligibility for this exact business model; sandbox create/verify/cancel/refund; signed webhook replay/idempotency; amount/currency/account matching; reconciliation; no redirect activation | **Blocked:** no provider selected/approved/account. Dodo remains disabled. |
| API/state coverage | OpenAPI schemas; malformed/oversized input, auth, owner, conflict, 429, 503 and error redaction; retry and idempotency | **Not run:** backend API contracts remain proposed only. |
| SEO truth | Canonical/domain verified; sitemap only genuinely public pages; noindex access distinction; structured data matches visible factual content; no thin location pages | **Partial existing static frontend only:** no production domain or live inventory source; inspect rendered production HTML after config. |
| Browser/accessibility | Requested viewports, keyboard, screen reader, zoom/reflow, reduced motion, axe/equivalent and manual WCAG 2.2 AA evaluation | **Not run:** no Playwright/Chromium/browser installed. Design specs are not QA evidence. |
| Quality/security | Typecheck, lint, build, automated tests, dependency audit, secret scan, CSP/security headers, penetration/threat review | **Stage 6 code checks pending.** Previous Stage 5 checks do not test new code. |
| Legal/publication | Verified entity/contact facts and counsel-approved policies, privacy map/retention, provider terms/eligibility | **Blocked:** publication and legal applicability decisions remain with owner/counsel. |

A gate marked blocked/not run must not be converted to pass by a successful local build or by static documentation. Any launch decision needs named reviewers and preserved evidence from configured staging.

## Incident and recovery checklist

- Identify who can disable auth mutations, listing writes, email sends, payments and admin actions without removing read-only recovery information.
- Have a documented webhook replay/reconciliation path that is idempotent and audited; never “fix” payment state by trusting a browser query parameter.
- For email incidents distinguish saved contact content from transport result and provide a safe retry that cannot duplicate messages indefinitely.
- For data exposure, preserve relevant logs safely, revoke/rotate credentials through the provider dashboard, assess affected records and follow counsel-approved incident handling. Do not put secrets or personal data in issue text.
- For a bad release, stop rollout, disable affected feature paths, deploy a compatible prior build and follow the migration-specific recovery plan. Do not claim rollback until data and provider state are reconciled.
