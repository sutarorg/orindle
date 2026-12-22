# Repair plan (dependency order)

1. Schema, grants, RLS and SQL domain functions; test on real PostgreSQL.
2. Environment validation, DB access with per-request RLS identity, Supabase Auth/Storage clients.
3. Auth and account.
4. Listing drafts, photos, moderation, atomic quotas.
5. Search, detail, seller page, contact reveal.
6. Favourites, enquiries, settings, analytics.
7. Contact/grievance tickets and email outbox.
8. Staff console.
9. Billing ledger and entitlement only; **no vendor adapter** until written eligibility.
10. SEO, headers, contrast, fonts.
11. CI, end-to-end and accessibility tests, evidence.

Risk priority: authorization/data exposure > data loss > false success > function > polish.

## Constraints
No hosted Supabase (connector off), no Docker, no GoTrue/PostgREST binaries. Local verification uses real PostgreSQL plus a **test double** for the Supabase Auth and Storage HTTP APIs (`tests/support/`). Anything that depends on the real services stays BLOCKED.

## Outcome (2026-12-22)
Implemented: schema/RLS, auth, profiles, listings and uploads, search, favourites, enquiries, support, email outbox, staff console, SEO basics, headers/CSP, tests, CI.
Not done: payments, MFA, change-email, avatars, staging, backup/restore, before screenshots. See `KNOWN_LIMITATIONS.md`.

## Architecture
Next.js server rendering and Server Actions -> `lib/server` -> PostgreSQL (direct connection, `SET LOCAL ROLE` for RLS) plus Supabase Auth and private Storage. Contracts are the SQL functions in `supabase/migrations/`; errors are `ORD:<code>`, mapped in `lib/errors.ts`.
