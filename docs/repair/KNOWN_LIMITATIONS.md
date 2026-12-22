> 2026-12-22 hardening changed several items below. Current open items: `FINAL_HARDENING_FINDINGS.md`.

# Known limitations

Not built:
- Payments: no checkout, provider adapter, payment webhook, reconciliation or invoices. Only the database lifecycle and the `PaymentProvider` interface exist. Premium cannot be bought.
- MFA enrolment; change-email; avatars; phone OTP verification; self-service erasure.
- CMS for guides/policies; editable SEO pages; admin bulk actions, case assignment to others.
- Orphaned-image sweeper; scheduler configuration (host specific).
- Admin category edits do not update the static category navigation and landing pages (they do affect the posting form).
- City landing pages cover a fixed city list.
- Sold, removed and expired listings return "unavailable"; no richer history page.

Not verified: everything listed as NOT RUN in `TEST_MATRIX.md`, above all hosted Supabase and real email.
