# Release evidence (2026-12-22, branch `arena/c8297d56-orindle`)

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
