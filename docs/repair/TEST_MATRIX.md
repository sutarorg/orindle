# Test matrix

| Suite | Command | Covers | Real vs stand-in |
|---|---|---|---|
| Unit + server (15) | `npm test` | money, policy slugs and refund text, redirects, return paths, assets, policy gate, listing validation, body parsing, email status ordering, categories, maintenance | pure code; server modules run under `--conditions=react-server` |
| Database (29) | `npm run test:db` | RLS, grants, quotas, photo cap, transitions, moderation, enquiries, contact opt-in, tickets, append-only, payment lifecycle, outbox, staff capability matrix, AAL2 enforcement, expiry visibility, worker lease, consent, erasure and legal hold, grievance ceilings | real PostgreSQL 17; `auth` schema imitated |
| Browser (12) | `npm run build && npm run test:e2e` | register/verify/sign-in, post with real upload, moderation, search, favourite, enquiry, contact, reset, staff MFA enrolment and use, sponsored/export, settings and consent, worker and health, email change, axe plus overflow over 30 routes x 6 viewports | real app, DB and Chromium; **Auth, Storage, Resend are stand-ins**; app connected as `orindle_app` |
| Load smoke | `npm run test:load` | 2,000 listings, 400 requests per path, concurrency 20; errors and latency in `test-results/load.json` | real app and DB in this sandbox; not a production performance claim |
| Static | `npm run typecheck`, `npm run lint` | | |
| Dependencies | `npm audit` | | |
| Migration history | `scripts/check-migrations.sh <base>` | shipped migrations are append-only (no edits, deletions or renames) | run in CI |
| Secrets | gitleaks in CI | full repository history | |

Not covered / NOT RUN: hosted Supabase or Resend; pgTAP (`supabase/tests` is empty, node tests are used instead); screen reader and manual keyboard passes; browsers other than Chromium; backup/restore; penetration test; browser tests for change-cover, pause/sold/renew, report, contact reveal, admin user/ticket/category/setting actions (several have database tests); before-repair screenshots. The load smoke is a local sanity check, not a capacity or performance certification.
