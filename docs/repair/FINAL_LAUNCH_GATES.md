# Launch gates (2026-12-22)

**Verdict: NOT CERTIFIED. Do not launch.** Local engineering checks are one gate of several.

| Gate | Status | Needs |
|---|---|---|
| Code: typecheck, lint, unit, database, build, browser, audit | See RELEASE_EVIDENCE | — |
| CI on this branch | PASS (push run `51097827070`) | re-run on every new commit; open a pull request |
| Hosted database: migrations, roles, app login | BLOCKED | Supabase project |
| Auth, TOTP, email templates | BLOCKED | Supabase project (staff MFA is verified locally against stand-ins) |
| Storage upload, serve, delete | BLOCKED | Supabase project |
| Email delivery and webhook | BLOCKED | Resend domain and keys |
| Scheduler | CONFIGURED; hosted execution not yet observed | daily Hobby cron (`0 4 * * *` via `vercel.json`) plus request-driven runs throttled to 5 minutes; Pro only needed for an unconditional 5-minute cadence on a site with zero traffic |
| Staging smoke and two-account isolation | BLOCKED | deployment |
| Backup and restore drill | BLOCKED | Supabase project |
| Manual accessibility | NOT RUN | a person with keyboard and screen reader |
| Operator details, approved policies | BLOCKED | owner, counsel |
| E-Commerce Amendment Rules (from 1 January 2027) | FAIL | findings O-01 to O-03 |
| Premium payments | BLOCKED (code complete, gate closed) | written Razorpay approval for this exact model, Test Mode account + plan + webhook, staging verification; live mode additionally needs production env + recorded approval ref + the six policy pages Razorpay requires for live keys |

Order: owner intake → staging → hosted gates → counsel sign-off → production.
Rollback: redeploy the previous build. The migration is forward-only; take a backup before applying it.
Builds made before this migration fail against it (they call service operations without the worker role grants), so deploy both together.
