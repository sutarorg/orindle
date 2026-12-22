# Final hardening: research (accessed 2026-12-22)

Engineering notes, not legal advice.

| Source | Takeaway |
|---|---|
| [G.S.R. 789(E), 9 Sep 2026](https://egazette.gov.in/WriteReadData/2026/276125.pdf) | E-Commerce Amendment Rules, in force 1 January 2027: operator identity and contacts; grievance acknowledged in 48 hours with a copy, redressed in one month; National Consumer Helpline; no search manipulation; labelled sponsored listings; prior price on reductions; dark-pattern compliance with yearly self-audit certificate; seller and goods details including country of origin; ranking parameters; no unrelated bundled fees. |
| [Next.js security release, 15 Dec 2026](https://nextjs.org/blog/december-2026-security-release) | Patched in 15.5.31, which is installed. Middleware is not an authorization boundary. |
| [Supabase MFA](https://supabase.com/docs/guides/auth/auth-mfa/totp) | TOTP enrol, challenge, verify; enforce `aal2` in the database as well as the server. |
| [Resend webhooks](https://resend.com/docs/webhooks/create-webhook) | At least once, unordered; dedupe on `svix-id`, order by event time. |
| [Vercel request headers](https://vercel.com/docs/headers/request-headers) | Vercel overwrites forwarded-address headers; that trust does not carry to other hosts. |
| [RBI e-mandate directions](https://www.rbi.org.in/Scripts/BS_ViewMasDirections.aspx?id=13374) | Recurring Premium needs additional authentication at registration, pre-debit notice and opt-out. |
| [Razorpay website details](https://razorpay.com/docs/payments/dashboard/account-settings/business-website-details/) | Live keys need contact, pricing, terms, privacy, shipping and refund pages. |
| Secondary summaries of the DPDP Rules 2025 | Most duties start 13 May 2027. Not checked against the gazette. |
