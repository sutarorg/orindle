# Final hardening: findings

Severity is this review's judgement. "Fixed" means fixed in the repository and, where a test is named, verified locally.
Nothing here has been verified on a hosted project. Fixes are in `supabase/migrations/20261222000005_hardening.sql` unless stated.

## Fixed

| ID | Severity | Finding | Fix |
|---|---|---|---|
| H-01 | High | Server-owned work ran with the connection's own privileges (usually the database owner). | `orindle_worker` role with named function grants; `orindle_app` login; tests run as it. |
| H-02 | High | Staff second factor was enforced only if an off-by-default database setting was on; staff read policies did not check it; no enrolment screen. | AAL2 required in SQL for staff capabilities; `/mfa`; DB and browser tests. |
| H-03 | High | A listing approved while duration was unset never expired; expiry depended on the job running. | Approval needs a duration; reads and interactions check expiry. |
| H-04 | High | Removing a photo, changing the cover, or changing price or location did not return a listing to review. | Re-review on content and photo changes. |
| H-05 | High | Upload size relied on `Content-Length`. | Streamed byte ceiling (`lib/server/body.ts`); browser and unit tests. |
| H-06 | High | Client address and origin trusted forwarded headers from any host. | Configured header only; canonical origin in production; unit test. |
| H-07 | High | No erasure or legal hold. | Staff erasure for an open privacy request; hold blocks it; DB tests. |
| H-08 | Medium | A webhook arriving before the send was recorded was lost; events out of order could regress status. | Events stored and applied by provider time. |
| H-09 | Medium | A 2xx send without a message id counted as sent. | Treated as failure and retried. |
| H-10 | Medium | A refund for any invoice ended the current period. | Payments linked to invoices. No payment adapter exists. |
| H-11 | Medium | No approved-policy versioning or re-consent. | Owner-approved versions with a text hash; consent required to post and enquire. |
| H-12 | Medium | Deleted photos left objects in storage. | Deletion queue with retry. |
| H-13 | Medium | Scheduled job had no lock, no record of success and no scheduler. | Run lease, health page, `vercel.json` cron. |
| H-14 | Medium | Change of email was not possible; sensitive change did not ask for the password. | Settings form; browser test (request only, not confirmation). |
| H-15 | Medium | Deactivating a category broke its existing listing pages. | Categories stay readable; closed to new submissions. |
| H-16 | Medium | A sponsored listing could also appear in the ordered results. | Excluded from the list below; browser test. |
| H-17 | Low | Featured lookup tested every published listing. | Set-based query. |
| H-18 | Low | Grievance targets could be set above 48 hours / one month. | Ceilings of 48 hours and 30 days. |
| H-19 | Low | CI actions pinned by tag; no secret scan, migration or whitespace check. | SHA pins, gitleaks over history, `scripts/check-migrations.sh`, load smoke. |
| H-20 | Low | With only sponsored matches, search also said "No listings match"; the block described staff picks as paid. | Message and wording corrected. |

## Open

| ID | Severity | Finding | Why open |
|---|---|---|---|
| O-01 | Launch blocker | E-Commerce Amendment Rules 2026 r.5(3)(a) and r.6(5): seller business name, registration status, address, customer care, email, GSTIN/MSME and country of origin are not collected or shown. | Whether and how they apply to private sellers on a classifieds site is a legal decision. |
| O-02 | Launch blocker | Policy text is an unapproved draft; operator and grievance details are absent. | Owner and counsel. |
| O-03 | Launch blocker | National Consumer Helpline convergence; yearly dark-pattern self-audit and certificate. | Owner. |
| O-04 | High | No hosted verification: roles and grants on Supabase, Auth TOTP, Storage, Resend, cron, backup/restore. | No connector enabled. |
| O-05 | High | No payment checkout or provider adapter; Premium cannot be sold. | Provider approval needed first. |
| O-06 | Medium | No self-service recovery for a lost staff authenticator. | Runbook: the owner removes the factor in Supabase Auth. |
| O-07 | Medium | `service_role` keeps broad database grants (Supabase default). The app uses its key for Storage and Auth administration only. | Restricting it needs a hosted project to test. |
| O-08 | Medium | No Content-Security-Policy header. | Needs a nonce design and browser verification. |
| O-09 | Low | `/api/account/export` and `/auth/confirm` coverage is partial or absent; several controls are tested only in the database (see the route matrix). | Test backlog. |
| O-10 | Low | No automatic price-reduction display, avatars or CMS. | Not offered; if price-drop claims are added the 30-day prior price rule applies. |
