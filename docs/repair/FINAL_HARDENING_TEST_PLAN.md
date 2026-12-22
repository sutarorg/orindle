# Final hardening: test plan

| Layer | Command | Proves | Does not prove |
|---|---|---|---|
| Unit | `npm test` | route mapping, webhook signature, proxy/origin trust, body ceiling, animated images, readiness gates | behaviour against providers |
| Database | `npm run test:db` | RLS, roles, AAL2, expiry, re-review, consent, erasure and hold, delivery ordering, leases, ledger | hosted Supabase grants |
| Browser | `npm run build && npm run test:e2e` | the journeys, every page rendering at six widths, axe at 1440 and 360; app connects as `orindle_app` | real Auth, Storage, email; manual accessibility |
| Load smoke | `npm run test:load` | no errors at concurrency 20 with 2,000 synthetic listings | hosted capacity or latency |
| Migrations | `scripts/check-migrations.sh <base>` | applied files unchanged | upgrade of a database with real data |

Hosted gates still to run: apply migrations to staging; `enable-app-login.sql`; TOTP; photo upload and delete; real email and webhook; cron; two-account isolation; backup and restore; keyboard and screen-reader pass.
