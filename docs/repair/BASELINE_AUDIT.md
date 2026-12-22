# Baseline audit — commit a684972 (2026-12-22)

Branch `arena/c8297d56-orindle`. The session is fixed to this branch, so it serves as the repair branch.
Environment: Node 22.22.3, npm 10.9.8, 2 CPU, 3 GB RAM, no Docker, no psql. Outbound access limited to GitHub, npm and PyPI.

| Check | Result before any edit |
|---|---|
| `npm ci` | PASS |
| `npm run typecheck` | PASS |
| `npm run lint` | PASS |
| `npm test` | PASS, 11 tests (utility-only) |
| `npm run build` | PASS |
| `npm audit` | PASS, 0 findings |
| Secret pattern scan of `git log --all -p` | 0 matches (limited pattern set, not a full scanner) |

Versions: next 15.5.31, react 19.3.1, tailwindcss 4.3.5, typescript 5.9.3.

## Confirmed defects (source read)
1. No database, migrations, RLS, data layer, auth, sessions or storage.
2. Only API route `/api/contact`, returning 503.
3. Auth forms validate locally and send nothing.
4. Post-ad wizard keeps state in the browser; publish disabled.
5. Search, listing, seller and location pages never query data.
6. Seller and admin routes are static "unavailable" previews.
7. No billing adapter, ledger or entitlement.
8. No CI.
9. Global scrollbar hidden; `#78847D` text token below AA on white; Plus Jakarta Sans ranked above Manrope.
10. `.env.example` variables unread by code.
