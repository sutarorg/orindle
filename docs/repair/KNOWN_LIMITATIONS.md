> 2026-12-22 hardening changed several items below. Current open items: `FINAL_HARDENING_FINDINGS.md`.

# Known limitations

Not built:
- Payments: the Razorpay Subscriptions integration (checkout, verify, cancel, raw-body webhook, reconciliation, admin/user billing screens) is code-complete behind a fail-closed gate, but there is **no Razorpay account, written approval, Test Mode verification or live credentials**, so Premium still cannot be bought anywhere. Nothing was ever called on the provider API from this environment. See `RAZORPAY_IMPLEMENTATION_PLAN.md` and the O-05 row in `CURRENT_LAUNCH_AUDIT.md`.
- MFA enrolment; change-email; avatars; phone OTP verification; self-service erasure.
- CMS for guides/policies; editable SEO pages; admin bulk actions, case assignment to others.
- Orphaned-image sweeper; scheduler configuration (host specific).
- Admin category edits do not update the static category navigation and landing pages (they do affect the posting form).
- City landing pages cover a fixed city list.
- Sold, removed and expired listings return "unavailable"; no richer history page.

Not verified: everything listed as NOT RUN in `TEST_MATRIX.md`, above all hosted Supabase and real email.
