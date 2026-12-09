# Stage 4 preliminary progress — 8 December 2026

**Incomplete; not launch-ready. Do not deploy the new migration or accept private data or payments.** This is a foundation for continued work, not the requested integrated backend.

## Implemented locally

- A strict client-side structural checker for exactly ten article packages, per-record errors, duplicate slug detection and normalized title warnings. It is not an import, server validation, publication or an authoritative check against the editorial archive. Source accuracy, rights, internal links and assets require human and server checks. The provisional input contract in `src/features/editorial/batch-validation.ts` needs reconciliation with the complete agreed import specification before using real packages.
- A provisional, unapplied SQL migration for user roles, profiles, advertiser profiles, categories, articles, settings, memberships and reservation foundations. Client grants, RLS and a service-role-only reservation function are explicit. It is neither the complete schema nor approved for deployment. Editorial data, storage and the rest of the application are not wired to it.
- Tests use PGlite with stubbed Supabase auth roles for preliminary SQL and policy behavior, including cross-user access, role mutation denial, public draft protection and sequential capacity checks. PGlite runs a single connection: the test does not prove behavior under concurrent transactions, hosted Supabase roles, JWTs, PostgREST or Storage. RLS must be verified with Supabase pgTAP and application-level tests before launch.

## Critical unfinished work

- Supabase project setup, migration review and application, full schema, real Auth/SSR, server authorization for every private route, Storage policy, article repository and published-slug validation. Admin/advertiser frontends are publicly accessible shells and must not receive private records yet.
- Import transaction and persistent editorial memory; comprehensive validation, archive duplicates, moderated publication, audit logs and admin workflows.
- Checkout, webhook signature verification/idempotence and safe conversion/reconciliation of reservations. A checkout may remain payable beyond a reservation expiry: until late payments, provider lifecycle, refunds and locking across all membership mutations are designed and tested, this reservation function must not be used for real checkout. Current default 15-minute expiry is not a payment guarantee.
- Moderation, private assets, fair delivery and first-party ledger, recommendations, contact storage, operational/legal setup and deployment.
- **Superseded 2026-12-09:** Google Analytics 4, Search Console and Gmail are removed from the product. See `REPAIR_AUDIT.md`.
- Full accessibility and screenshot matrix, real multi-tenant security testing, concurrent load/race tests, external provider sandbox and production smoke tests, field performance and launch sign-off. No provider has been tested or claimed connected.

## Local verification

- Production Next build, ESLint and TypeScript passed. Unit tests: 58/58, including 5 SQL simulations and 5 batch-validation tests. Admin Chromium tests: 7/7. Full browser regression, production deployment, live database and real provider integration were not tested in this Stage 4 work. Vitest emits a non-fatal config loader advisory.
- No new screenshots retained. No credentials are included in the repository. Supabase and Vercel were turned off in the conversation; the owner must turn them on to inspect their connected projects. Dodo and Supabase integrations require appropriately provisioned accounts and secure secrets outside the chat.

## Offline continuation — later on 8 December 2026

The earlier "local check only" and "import transaction not implemented" statements above describe the previous checkpoint. This continuation adds an **unapplied, unconnected** transaction and endpoint:

- `202612080002_editorial_memory.sql` stores batches, draft-associated memory, source records, media metadata and requested internal links. A service-role-only function checks the caller's admin role, serializes imports, writes ten drafts atomically and refuses duplicate slugs and normalized exact titles. It does not publish articles. A rollback test deliberately fails the tenth record; all writes roll back in the PGlite simulation.
- `POST /api/admin/editorial/import` uses verified Supabase claims, reads the caller's own database role, checks an explicitly configured origin, limits request bytes, performs structural validation and invokes the privileged RPC only after authorization. Returns no-store responses. It is **not connected to the dashboard** and has only mocked route tests, not live Supabase tests. This endpoint has no durable request-idempotency protocol, no rate limiting, no complete security review, and no UI recovery for ambiguous network errors. It must not be enabled for production use. Full SSR session refresh/proxy integration, complete trusted validation, media existence/rights checks, comprehensive audit and contract reconciliation are still required. In particular SQL normalization is not identical to client Unicode normalization, and server/database uniqueness checks are not semantic-duplicate detection.
- `202612080003_ad_foundation.sql` adds private moderation/version and privacy-minimized ledger tables with preliminary RLS/grants; advertiser identity is tied to creative identity by foreign key. No upload, serving, reporting or public event endpoint exists. Storage isolation and real eligibility/anti-fraud checks remain unimplemented.
- The service client uses `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, and server-only `SUPABASE_SERVICE_ROLE_KEY`; the import route requires `ORINDLE_SITE_ORIGIN`, an exact canonical origin with no trailing slash. These are variable names only: values must be provisioned securely outside the repository. Do not configure production until the remaining security work is complete. Never put the service role in a public variable. Current installed Supabase JS warns on Node 20; use Node 22 or later and verify provider/runtime compatibility before deployment.
- Local verification at this checkpoint: production build, lint, TypeScript, **70/70 unit tests** (including 11 PGlite SQL simulations and 6 mocked route tests) and **17/17 admin/advertiser Chromium tests** passed. The full public browser regression and live Supabase/provider/concurrency tests were not run. `npm audit` reported zero findings for the installed dependency tree at the time of the check. No screenshots were retained.

**Still not launch-ready.** The original critical unfinished work remains, apart from the preliminary offline transaction and endpoint described here. In particular the application does not currently persist data, accept payments, deliver ads or send email.
