# Owner actions

See also `FINAL_LAUNCH_GATES.md` and `FINAL_OWNER_LEGAL_INTAKE.md`.

Enter secrets only in the hosting and provider dashboards, never in chat or Git.

## To get a staging site
1. **Supabase**: create a staging project; apply `supabase/migrations/` in order (`supabase db push`); confirm bucket `listing-media` is private. Run `supabase/scripts/enable-app-login.sql`, set its password, and use `orindle_app` in `DATABASE_URL`.
2. Supabase Auth: require email confirmation; minimum password length 10; set Site URL and allow `<SITE_URL>/auth/callback`; configure your own SMTP (for Resend). Recommended templates link to `<SITE_URL>/auth/confirm?token_hash={{ .TokenHash }}&type=email` (recovery: `type=recovery`), which also works across devices. Enable TOTP multi-factor.
3. **Vercel** (or any Node host): set the variables in `.env.example` (`APP_ENV=staging`).
4. Scheduling: `vercel.json` already calls `GET /api/cron/outbox` **once a day** (`0 4 * * *`, allowed on Vercel Hobby — the free tier rejects `*/5 * * * *`), authenticated with `Authorization: Bearer <CRON_SECRET>`. Between cron runs the app runs the same worker itself after responses (5-minute cooldown, `worker_runs` freshness check, existing `begin_run` lease), so email retries, listing expiry, cleanup and payment reconciliation keep their cadence while the site has traffic. On a Pro plan you may change the cron back to `*/5 * * * *` for a guaranteed cadence on an idle site.
5. **Resend**: verify the sending domain; add a webhook to `/api/webhooks/resend`.
6. Register your account, verify it, then run `supabase/scripts/grant-staff.sql`. Staff enrol an authenticator at `/mfa`. When every staff member has enrolled, also enable database-level enforcement (new connections only): `alter database postgres set app.require_aal2 = 'on';`.
7. In `/admin/settings` set listing duration and grievance timings.
8. Run the smoke checks: register, verify, post, approve, enquire, contact, reset; repeat the two-user access checks.

## Payments (Razorpay) — after written approval
1. Obtain **written Razorpay approval for this exact model** (ORINDLE Premium ₹499/month subscription; ORINDLE never touches buyer→seller money). Test Mode is not approval; never switch providers silently.
2. Create the Razorpay account and complete Dashboard "Business Website Details" — live API keys are withheld until Shipping policy, Contact us, Pricing details, Terms and conditions, Privacy policy and Cancellation and Refunds pages are on the site (O-02/counsel first).
3. Create the Plan (`period=monthly`, `interval=1`, `item.amount=49900`, `item.currency=INR`) and put its id in `RAZORPAY_PLAN_ID`.
4. Enter `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`, `RAZORPAY_PLAN_ID`, `RAZORPAY_MODE` **only in the hosting env dashboard** (start with `test`), plus `RAZORPAY_APPROVAL_REF` (the approval reference) before any live mode.
5. Point a Razorpay webhook at `<SITE_URL>/api/webhooks/razorpay` for `subscription.*` events; the app verifies the raw-body HMAC and is idempotent on `x-razorpay-event-id`.
6. Verify in staging: mandate/authorise with a test card, confirm entitlement activates only after the first captured invoice, cancel at period end, and check `/admin` payment queue facts.

## Decisions
- Legal entity, addresses, customer care and grievance officer (env variables).
- Counsel approval of all policy text; statutory classification; E-Commerce Amendment Rules 2026 (in force **1 January 2027**).
- GST display, renewal/cancel/downgrade/expiry rules; written payment-provider approval for this model (Razorpay, see above).
- Whether 3 listings is the right threshold for indexing city/category pages.
- Retention periods and account-erasure procedure.
- Confirm ownership of orindle.com.
