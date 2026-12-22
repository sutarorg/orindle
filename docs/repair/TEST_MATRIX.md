# Test matrix

| Suite | Command | Covers | Real vs stand-in |
|---|---|---|---|
| Unit (11) | `npm test` | money, policy slugs/refund text, redirects, return paths, assets | pure code |
| Database (14) | `npm run test:db` | RLS, grants, quotas, photo cap, transitions, moderation, enquiries, contact opt-in, tickets, append-only, payment lifecycle, outbox | real PostgreSQL 17; `auth` schema imitated |
| Browser (8) | `npm run build && npm run test:e2e` | register/verify/sign-in, post with real upload, moderation, search, favourite, enquiry, contact, reset, axe + overflow over 30 routes x 6 viewports | real app, DB and Chromium; **Auth, Storage, Resend are stand-ins** |
| Static | `npm run typecheck`, `npm run lint` | | |
| Dependencies | `npm audit` | | |

Not covered / NOT RUN: hosted Supabase or Resend; pgTAP (`supabase/tests` is empty, node tests are used instead); load and performance; screen reader and manual keyboard passes; browsers other than Chromium; backup/restore; penetration test; browser tests for change-cover, pause/sold/renew, report, contact reveal, admin user/ticket/category/setting actions (several have database tests); before-repair screenshots.
