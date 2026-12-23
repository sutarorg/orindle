# Release evidence (2026-12-22, branch `arena/27ce2aac-orindle`) — Razorpay Subscriptions

Status: **NOT CERTIFIED** (see `FINAL_LAUNCH_GATES.md`). All results are local, with embedded PostgreSQL and stand-ins for Auth, Storage, email and **Razorpay** (no account, no credentials, no provider API call was ever made).

| Gate | Result |
|---|---|
| typecheck | PASS |
| lint | PASS (0 errors, 4 pre-existing `<img>` warnings) |
| unit + server | PASS 22/22 (includes `tests/razorpay.test.ts`: both HMAC contracts, PII-free parsing, event mapping matrix, plan contract, gate across mode×environment×approval) |
| database | PASS 36/36 (hardening 15, security 14, new `razorpay` 7: attempts, attach, receipts, mandate-vs-paid entitlement, refunds, recon, grant matrix) |
| production build | PASS |
| browser | PASS 13/13, 0 skipped, including new journey "billing fails closed without an approved payment provider" (page notice, checkout 403 `not_configured`, webhook 503) |
| load smoke | 0 errors in 2,400 requests |
| npm audit | 0 findings |
| migration history | PASS (`scripts/check-migrations.sh 2a6cbea` — append-only) |
| CI (this branch) | PASS, run `51322716146` — all steps: typecheck, lint, unit, database, build, browser journeys, load, gitleaks, migration check |

Hard gates unchanged: no live mode without written Razorpay approval for this exact model; the gate fails closed (`RAZORPAY_MODE` unset/missing credentials → checkout refuses); no secrets in Git/chat/docs.

---

# Earlier release evidence (2026-12-22, branch `arena/3eaf1984-orindle`)

Status: **NOT CERTIFIED** (see `FINAL_LAUNCH_GATES.md`). All results are local, with embedded PostgreSQL and stand-ins for Auth, Storage and email.

| Gate | Result |
|---|---|
| typecheck | PASS |
| lint | PASS (0 errors, 4 `<img>` warnings) |
| unit | PASS 15/15 |
| database | PASS 29/29 |
| server-side unit (`tests/server.test.ts`) | PASS (inside the 15) |
| production build | PASS |
| browser | PASS 12/12, 0 skipped (app connected as `orindle_app`) |
| load smoke | 0 errors in 2,400 requests; 2,000 listings, concurrency 20; p95 about 1.0–1.4 s on list pages in this sandbox |
| npm audit | 0 findings |
| secret scan | local pattern scan and detect-secrets over history: nothing found; gitleaks runs in CI |
| CI (push `51097827070`) | PASS, all steps (unit, database, build, browser, load, gitleaks, migration check) |

One earlier browser run stayed on the post-ad form after submit (journey 3). The cause was not identified; later runs passed. Treat it as possible flakiness.

---

## Earlier record (branch `arena/c8297d56-orindle`)

Status: **INCOMPLETE** for the full brief; core journeys work against test stand-ins. **Not launch ready.**

Baseline (`a684972`): install, typecheck, lint, build passed; 11/11 tests; audit 0.

Local sandbox results after repair:
| Gate | Result |
|---|---|
| typecheck | PASS |
| lint | PASS (0 errors, 4 `<img>` warnings; photos are served by an authorising route) |
| unit | PASS 11/11 |
| database | PASS 14/14 (about 2 s after start-up) |
| production build | PASS |
| browser | PASS 8/8 (about 3 min; twice more after the teardown fix) |
| npm audit | PASS, 0 findings |

GitHub Actions:
| Run | Commit | Result |
|---|---|---|
| 51068320855 | 79a6376 | FAIL at browser step; typecheck, lint, unit, database, build passed. Cause unknown (log host unreachable from the build sandbox). |
| 51069201374 | 89e993d | PASS, all steps |
| 51070325162 | 1d43ee2 | FAIL: 8/8 journeys passed, but the test file exited non-zero |
| 51072638133 | 5659c60 | PASS, all steps (after fixing shutdown order) |

The second failure matched a teardown race (PostgreSQL stopping before the app had exited). The first run's cause was never read, so the same explanation for it is an inference. After the fix: 2 local passes and 1 CI pass.

Screenshots are produced in `test-results/screenshots/` (not committed; uploaded as a CI artifact).

BLOCKED: staging deploy and smoke test, real email delivery, real storage, payments, backup/restore, legal approval. No deployment URL is claimed.
