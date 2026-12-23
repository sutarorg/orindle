# Route-by-route audit

State after repair, 2026-12-22. "Baseline" findings are in `BASELINE_AUDIT.md`.

Evidence levels: **Journey** = behaviour asserted in `tests/e2e`; **Sweep** = loaded at six viewports with axe (WCAG A/AA rules, run at 1440 and 360) and overflow checks; **Build only** = compiles and typechecks, not exercised in a browser. All browser evidence uses test stand-ins for Supabase Auth, Storage and Resend.

Common to every route: rendered per request; nonce CSP and security headers; header/footer and skip link (staff pages use their own shell); no screen-reader or manual keyboard audit has been done.

## `/about`
- **Files:** `app/about/page.tsx`
- **Purpose:** Company description
- **Audience / authorization:** Public. Public data only; no private fields.
- **Components:** page only
- **Data / API:** static
- **Controls:** links
- **States:** static
- **SEO:** Indexable
- **Evidence:** Build only
- **Remaining / acceptance:** Owner to verify claims

## `/admin/audit-logs`
- **Files:** `app/admin/audit-logs/page.tsx`, `components/admin/staff-page.tsx`
- **Purpose:** Audit logs: Read an append-only record of privileged actions; ordinary administrators cannot edit or delete audit entries.
- **Audience / authorization:** Staff with `admin.audit.read`. Database RLS plus SQL function checks.
- **Components:** `components/admin/staff-page`
- **Data / API:** `StaffPage` query under RLS; writes via `adminAction` -> capability-checked SQL function
- **Controls:** search, pager
- **States:** signed-out redirect / unauthorized / empty / data
- **SEO:** noindex
- **Evidence:** Journey: approval recorded; Sweep
- **Remaining / acceptance:** No MFA enrolment; no bulk actions

## `/admin/categories`
- **Files:** `app/admin/categories/page.tsx`, `components/admin/staff-page.tsx`
- **Purpose:** Categories: Review the category hierarchy, routes and attribute schema; deactivation must show references and impact.
- **Audience / authorization:** Staff with `admin.categories.read`. Database RLS plus SQL function checks.
- **Components:** `components/admin/staff-page`
- **Data / API:** `StaffPage` query under RLS; writes via `adminAction` -> capability-checked SQL function
- **Controls:** create/update
- **States:** signed-out redirect / unauthorized / empty / data
- **SEO:** noindex
- **Evidence:** Build only
- **Remaining / acceptance:** No MFA enrolment; no bulk actions

## `/admin/contact-messages`
- **Files:** `app/admin/contact-messages/page.tsx`, `components/admin/staff-page.tsx`
- **Purpose:** Contact messages: Inspect persisted contact submissions and separately tracked email-delivery state.
- **Audience / authorization:** Staff with `admin.contact.read`. Database RLS plus SQL function checks.
- **Components:** `components/admin/staff-page`
- **Data / API:** `StaffPage` query under RLS; writes via `adminAction` -> capability-checked SQL function
- **Controls:** filter, status, reply, retry dead email
- **States:** signed-out redirect / unauthorized / empty / data
- **SEO:** noindex
- **Evidence:** Build only
- **Remaining / acceptance:** No MFA enrolment; no bulk actions

## `/admin/content`
- **Files:** `app/admin/content/page.tsx`, `components/admin/staff-page.tsx`
- **Purpose:** Content management: Manage published guide/help/editorial records only if an approved persistent CMS exists.
- **Audience / authorization:** Staff with `admin.content.read`. Database RLS plus SQL function checks.
- **Components:** `components/admin/staff-page`
- **Data / API:** `StaffPage` query under RLS; writes via `adminAction` -> capability-checked SQL function
- **Controls:** read-only
- **States:** signed-out redirect / unauthorized / empty / data
- **SEO:** noindex
- **Evidence:** Build only
- **Remaining / acceptance:** Read-only; no CMS

## `/admin/featured`
- **Files:** `app/admin/featured/page.tsx`, `components/admin/staff-page.tsx`
- **Purpose:** Featured listings: Review Premium placement eligibility and any explicitly authorized manual placement with an audit trail.
- **Audience / authorization:** Staff with `admin.featured.read`. Database RLS plus SQL function checks.
- **Components:** `components/admin/staff-page`
- **Data / API:** `StaffPage` query under RLS; writes via `adminAction` -> capability-checked SQL function
- **Controls:** read-only
- **States:** signed-out redirect / unauthorized / empty / data
- **SEO:** noindex
- **Evidence:** Build only
- **Remaining / acceptance:** No MFA enrolment; no bulk actions

## `/admin/listings/[id]`
- **Files:** `app/admin/listings/[id]/page.tsx`, `components/admin/staff-page.tsx`
- **Purpose:** Listing detail: Review one listing in context, including its media, owner-safe seller context, reports and moderation history.
- **Audience / authorization:** Staff with `admin.listings.read`. Database RLS plus SQL function checks.
- **Components:** `components/admin/staff-page`
- **Data / API:** `StaffPage` query under RLS; writes via `adminAction` -> capability-checked SQL function
- **Controls:** approve/reject/remove/reinstate, featured days, reason
- **States:** signed-out redirect / unauthorized / empty / data
- **SEO:** noindex
- **Evidence:** Journey: approve; Sweep
- **Remaining / acceptance:** No MFA enrolment; no bulk actions

## `/admin/listings`
- **Files:** `app/admin/listings/page.tsx`, `components/admin/staff-page.tsx`
- **Purpose:** All listings: Find and inspect catalogue listings using server-backed search, filters, sort and pagination.
- **Audience / authorization:** Staff with `admin.listings.read`. Database RLS plus SQL function checks.
- **Components:** `components/admin/staff-page`
- **Data / API:** `StaffPage` query under RLS; writes via `adminAction` -> capability-checked SQL function
- **Controls:** search, status, pager
- **States:** signed-out redirect / unauthorized / empty / data
- **SEO:** noindex
- **Evidence:** Sweep
- **Remaining / acceptance:** No MFA enrolment; no bulk actions

## `/admin/listings/pending`
- **Files:** `app/admin/listings/pending/page.tsx`, `components/admin/staff-page.tsx`
- **Purpose:** Pending moderation: Prioritize submitted listings by verified queue age and policy-approved urgency.
- **Audience / authorization:** Staff with `admin.listings.review`. Database RLS plus SQL function checks.
- **Components:** `components/admin/staff-page`
- **Data / API:** `StaffPage` query under RLS; writes via `adminAction` -> capability-checked SQL function
- **Controls:** search, pager
- **States:** signed-out redirect / unauthorized / empty / data
- **SEO:** noindex
- **Evidence:** Journey: approve
- **Remaining / acceptance:** No MFA enrolment; no bulk actions

## `/admin/listings/removed`
- **Files:** `app/admin/listings/removed/page.tsx`, `components/admin/staff-page.tsx`
- **Purpose:** Removed and rejected listings: Review a retained decision record, reason, actor and appeal state before any eligible restoration.
- **Audience / authorization:** Staff with `admin.listings.read`. Database RLS plus SQL function checks.
- **Components:** `components/admin/staff-page`
- **Data / API:** `StaffPage` query under RLS; writes via `adminAction` -> capability-checked SQL function
- **Controls:** search, pager
- **States:** signed-out redirect / unauthorized / empty / data
- **SEO:** noindex
- **Evidence:** Build only
- **Remaining / acceptance:** No MFA enrolment; no bulk actions

## `/admin/listings/reported`
- **Files:** `app/admin/listings/reported/page.tsx`, `components/admin/staff-page.tsx`
- **Purpose:** Reported listings: Review reported catalogue content and each report without treating an allegation as a finding.
- **Audience / authorization:** Staff with `admin.reports.read`. Database RLS plus SQL function checks.
- **Components:** `components/admin/staff-page`
- **Data / API:** `StaffPage` query under RLS; writes via `adminAction` -> capability-checked SQL function
- **Controls:** pager
- **States:** signed-out redirect / unauthorized / empty / data
- **SEO:** noindex
- **Evidence:** Build only
- **Remaining / acceptance:** No MFA enrolment; no bulk actions

## `/admin`
- **Files:** `app/admin/page.tsx`, `components/admin/staff-page.tsx`
- **Purpose:** Operations overview: A concise view of the operational queues and service signals that staff are allowed to see.
- **Audience / authorization:** Staff with `admin.overview.read`. Database RLS plus SQL function checks.
- **Components:** `components/admin/staff-page`
- **Data / API:** `StaffPage` query under RLS; writes via `adminAction` -> capability-checked SQL function
- **Controls:** read-only
- **States:** signed-out redirect / unauthorized / empty / data
- **SEO:** noindex
- **Evidence:** Journey: signed-out and non-staff refused; Sweep
- **Remaining / acceptance:** No MFA enrolment; no bulk actions

## `/admin/payments`
- **Files:** `app/admin/payments/page.tsx`, `components/admin/staff-page.tsx`
- **Purpose:** Payments: Inspect a verified transaction ledger without exposing payment credentials or provider secrets.
- **Audience / authorization:** Staff with `admin.payments.read`. Database RLS plus SQL function checks.
- **Components:** `components/admin/staff-page`
- **Data / API:** `StaffPage` query under RLS; writes via `adminAction` -> capability-checked SQL function
- **Controls:** read-only
- **States:** signed-out redirect / unauthorized / empty / data
- **SEO:** noindex
- **Evidence:** Sweep; renders ledger rows with provider payment/invoice ids and payment Configuration gates from readiness
- **Remaining / acceptance:** Read-only; refunds are recorded by reconciliation, no staff refund action

## `/admin/reports`
- **Files:** `app/admin/reports/page.tsx`, `components/admin/staff-page.tsx`
- **Purpose:** Reports and complaints: Triage listing reports, account reports and formal complaints with sensitivity-aware access.
- **Audience / authorization:** Staff with `admin.reports.read`. Database RLS plus SQL function checks.
- **Components:** `components/admin/staff-page`
- **Data / API:** `StaffPage` query under RLS; writes via `adminAction` -> capability-checked SQL function
- **Controls:** actioned/dismiss with reason
- **States:** signed-out redirect / unauthorized / empty / data
- **SEO:** noindex
- **Evidence:** Build only
- **Remaining / acceptance:** No MFA enrolment; no bulk actions

## `/admin/seo-pages`
- **Files:** `app/admin/seo-pages/page.tsx`, `components/admin/staff-page.tsx`
- **Purpose:** SEO landing pages: Curate only supported city/category pages with live inventory and distinct useful context.
- **Audience / authorization:** Staff with `admin.seo.read`. Database RLS plus SQL function checks.
- **Components:** `components/admin/staff-page`
- **Data / API:** `StaffPage` query under RLS; writes via `adminAction` -> capability-checked SQL function
- **Controls:** read-only
- **States:** signed-out redirect / unauthorized / empty / data
- **SEO:** noindex
- **Evidence:** Build only
- **Remaining / acceptance:** Read-only; no CMS

## `/admin/settings`
- **Files:** `app/admin/settings/page.tsx`, `components/admin/staff-page.tsx`
- **Purpose:** Platform settings: Review non-secret configuration groups; changes require validated scope, permission and audit history.
- **Audience / authorization:** Staff with `admin.settings.read`. Database RLS plus SQL function checks.
- **Components:** `components/admin/staff-page`
- **Data / API:** `StaffPage` query under RLS; writes via `adminAction` -> capability-checked SQL function
- **Controls:** set/clear value with reason
- **States:** signed-out redirect / unauthorized / empty / data
- **SEO:** noindex
- **Evidence:** Sweep
- **Remaining / acceptance:** No MFA enrolment; no bulk actions

## `/admin/subscriptions`
- **Files:** `app/admin/subscriptions/page.tsx`, `components/admin/staff-page.tsx`
- **Purpose:** Subscriptions: Inspect provider-confirmed plan state and period details; browser state is never evidence of payment.
- **Audience / authorization:** Staff with `admin.subscriptions.read`. Database RLS plus SQL function checks.
- **Components:** `components/admin/staff-page`
- **Data / API:** `StaffPage` query under RLS; writes via `adminAction` -> capability-checked SQL function
- **Controls:** read-only
- **States:** signed-out redirect / unauthorized / empty / data
- **SEO:** noindex
- **Evidence:** Sweep; renders provider subscription id, plan binding, mode, status, period, cancel/recon timestamps
- **Remaining / acceptance:** Read-only; browser state is never evidence of payment (provider truth via webhook/reconciliation)

## `/admin/support`
- **Files:** `app/admin/support/page.tsx`, `components/admin/staff-page.tsx`
- **Purpose:** Support inbox: Review actual support requests, assignments and confirmed communication outcomes.
- **Audience / authorization:** Staff with `admin.support.read`. Database RLS plus SQL function checks.
- **Components:** `components/admin/staff-page`
- **Data / API:** `StaffPage` query under RLS; writes via `adminAction` -> capability-checked SQL function
- **Controls:** filter, status, note, email reply
- **States:** signed-out redirect / unauthorized / empty / data
- **SEO:** noindex
- **Evidence:** Sweep
- **Remaining / acceptance:** No MFA enrolment; no bulk actions

## `/admin/system-health`
- **Files:** `app/admin/system-health/page.tsx`, `components/admin/staff-page.tsx`
- **Purpose:** System health: Show only real probe outcomes and separate unknown, not configured, degraded and healthy states.
- **Audience / authorization:** Staff with `admin.health.read`. Database RLS plus SQL function checks.
- **Components:** `components/admin/staff-page`
- **Data / API:** `StaffPage` query under RLS; writes via `adminAction` -> capability-checked SQL function
- **Controls:** read-only
- **States:** signed-out redirect / unauthorized / empty / data
- **SEO:** noindex
- **Evidence:** Sweep
- **Remaining / acceptance:** No MFA enrolment; no bulk actions

## `/admin/users/[id]`
- **Files:** `app/admin/users/[id]/page.tsx`, `components/admin/staff-page.tsx`
- **Purpose:** User detail: View only the account, listing, report, subscription, support and audit context allowed for the verified staff purpose.
- **Audience / authorization:** Staff with `admin.users.read`. Database RLS plus SQL function checks.
- **Components:** `components/admin/staff-page`
- **Data / API:** `StaffPage` query under RLS; writes via `adminAction` -> capability-checked SQL function
- **Controls:** suspend/reactivate, until, reason
- **States:** signed-out redirect / unauthorized / empty / data
- **SEO:** noindex
- **Evidence:** Build only
- **Remaining / acceptance:** No MFA enrolment; no bulk actions

## `/admin/users`
- **Files:** `app/admin/users/page.tsx`, `components/admin/staff-page.tsx`
- **Purpose:** Users: Search staff-authorized account summaries without exposing unnecessary personal information.
- **Audience / authorization:** Staff with `admin.users.read`. Database RLS plus SQL function checks.
- **Components:** `components/admin/staff-page`
- **Data / API:** `StaffPage` query under RLS; writes via `adminAction` -> capability-checked SQL function
- **Controls:** search, pager
- **States:** signed-out redirect / unauthorized / empty / data
- **SEO:** noindex
- **Evidence:** Sweep
- **Remaining / acceptance:** No MFA enrolment; no bulk actions

## `/analytics`
- **Files:** `app/analytics/page.tsx`
- **Purpose:** Views and enquiries (Premium)
- **Audience / authorization:** Signed-in, verified user. Database RLS plus SQL function checks.
- **Components:** `components/page-shell`, `lib/server/db`, `lib/server/session`
- **Data / API:** listing_view_daily under RLS
- **Controls:** -
- **States:** locked for Free / empty
- **SEO:** noindex
- **Evidence:** Sweep
- **Remaining / acceptance:** Premium view not browser-tested

## `/auth/error`
- **Files:** `app/auth/error/page.tsx`
- **Purpose:** Safe auth failure
- **Audience / authorization:** Public. Public data only; no private fields.
- **Components:** `components/auth-ui`
- **Data / API:** none
- **Controls:** recovery links
- **States:** static
- **SEO:** noindex
- **Evidence:** Build only
- **Remaining / acceptance:** Status pages do not assert server state

## `/billing`
- **Files:** `app/billing/page.tsx`
- **Purpose:** Payment history: own ledger rows with period, invoice id, amount/currency and state; no provider secrets.
- **Audience / authorization:** Signed-in, verified user. Database RLS plus SQL function checks.
- **Components:** `components/page-shell`, `lib/billing/money`, `lib/server/db`, `lib/server/session`
- **Data / API:** payment_ledger under RLS (invoice column populated for Razorpay payments)
- **Controls:** -
- **States:** empty / data
- **SEO:** noindex
- **Evidence:** Sweep
- **Remaining / acceptance:** No GST/invoice documents (owner/accountant decision)

## `/categories/[slug]`
- **Files:** `app/categories/[slug]/page.tsx`
- **Purpose:** Category results
- **Audience / authorization:** Public. Public data only; no private fields.
- **Components:** `components/listing-filters`, `components/search-results`, `lib/marketplace`, `lib/search-params`, `lib/server/listings`
- **Data / API:** searchListings
- **Controls:** filters, sort, pager
- **States:** results / empty / unavailable / 404
- **SEO:** Canonical; indexed only with 3+ published listings
- **Evidence:** Sweep
- **Remaining / acceptance:** Indexed only with 3+ listings

## `/categories`
- **Files:** `app/categories/page.tsx`
- **Purpose:** Category index
- **Audience / authorization:** Public. Public data only; no private fields.
- **Components:** `components/site`
- **Data / API:** lib/marketplace taxonomy
- **Controls:** category links
- **States:** static
- **SEO:** Indexable
- **Evidence:** Build only
- **Remaining / acceptance:** Admin category changes do not yet alter this list

## `/checkout/failed`
- **Files:** `app/checkout/failed/page.tsx`
- **Purpose:** Checkout return
- **Audience / authorization:** Public. Public data only; no private fields.
- **Components:** `components/system-state-page`
- **Data / API:** none
- **Controls:** links
- **States:** informational
- **SEO:** noindex
- **Evidence:** Build only
- **Remaining / acceptance:** Unused until a provider exists

## `/checkout/pending`
- **Files:** `app/checkout/pending/page.tsx`
- **Purpose:** Checkout return
- **Audience / authorization:** Public. Public data only; no private fields.
- **Components:** `components/system-state-page`
- **Data / API:** none
- **Controls:** links
- **States:** informational
- **SEO:** noindex
- **Evidence:** Build only
- **Remaining / acceptance:** Unused until a provider exists

## `/checkout/success`
- **Files:** `app/checkout/success/page.tsx`
- **Purpose:** Checkout return
- **Audience / authorization:** Public. Public data only; no private fields.
- **Components:** `components/system-state-page`
- **Data / API:** none
- **Controls:** links
- **States:** never claims payment or activation
- **SEO:** noindex
- **Evidence:** Build only
- **Remaining / acceptance:** Unused until a provider exists

## `/community-guidelines`
- **Files:** `app/community-guidelines/page.tsx`
- **Purpose:** Policy (draft)
- **Audience / authorization:** Public. Public data only; no private fields.
- **Components:** `components/legal/policy-page`
- **Data / API:** lib/policies
- **Controls:** related links
- **States:** draft notice shown
- **SEO:** noindex
- **Evidence:** Build only
- **Remaining / acceptance:** Counsel and owner approval

## `/contact`
- **Files:** `app/contact/page.tsx`
- **Purpose:** Support, grievance, appeal, privacy intake
- **Audience / authorization:** Public. Public data only; no private fields.
- **Components:** `components/contact-form`, `lib/server/env`
- **Data / API:** POST /api/contact -> submit_ticket
- **Controls:** type, name, email, subject, message, honeypot
- **States:** sending / received with reference / rejected / limited / unavailable
- **SEO:** Indexable
- **Evidence:** Journey: reference returned; Sweep
- **Remaining / acceptance:** Real email delivery unverified

## `/cookies`
- **Files:** `app/cookies/page.tsx`
- **Purpose:** Policy (draft)
- **Audience / authorization:** Public. Public data only; no private fields.
- **Components:** `components/legal/policy-page`
- **Data / API:** lib/policies
- **Controls:** related links
- **States:** draft notice shown
- **SEO:** noindex
- **Evidence:** Build only
- **Remaining / acceptance:** Counsel and owner approval

## `/email/expired`
- **Files:** `app/email/expired/page.tsx`
- **Purpose:** Bad or used link
- **Audience / authorization:** Public. Public data only; no private fields.
- **Components:** `components/system-state-page`
- **Data / API:** none
- **Controls:** recovery links
- **States:** static
- **SEO:** noindex
- **Evidence:** Build only
- **Remaining / acceptance:** Status pages do not assert server state

## `/email/failed`
- **Files:** `app/email/failed/page.tsx`
- **Purpose:** No email received
- **Audience / authorization:** Public. Public data only; no private fields.
- **Components:** `components/system-state-page`
- **Data / API:** none
- **Controls:** recovery links
- **States:** static
- **SEO:** noindex
- **Evidence:** Build only
- **Remaining / acceptance:** Status pages do not assert server state

## `/email/verification-sent`
- **Files:** `app/email/verification-sent/page.tsx`
- **Purpose:** After registration
- **Audience / authorization:** Public. Public data only; no private fields.
- **Components:** `components/system-state-page`
- **Data / API:** none
- **Controls:** recovery links
- **States:** static
- **SEO:** noindex
- **Evidence:** Build only
- **Remaining / acceptance:** Status pages do not assert server state

## `/email/verified`
- **Files:** `app/email/verified/page.tsx`
- **Purpose:** Verification landing
- **Audience / authorization:** Public. Public data only; no private fields.
- **Components:** `components/system-state-page`
- **Data / API:** none
- **Controls:** recovery links
- **States:** static
- **SEO:** noindex
- **Evidence:** Build only
- **Remaining / acceptance:** Status pages do not assert server state

## `/enquiries`
- **Files:** `app/enquiries/page.tsx`
- **Purpose:** Sent and received enquiries
- **Audience / authorization:** Signed-in, verified user. Database RLS plus SQL function checks.
- **Components:** `app/actions/account`, `components/action-form`, `components/page-shell`, `lib/server/db`, `lib/server/session`
- **Data / API:** enquiries under RLS
- **Controls:** mark read/replied/closed
- **States:** empty / list
- **SEO:** noindex
- **Evidence:** Journey: seller receives enquiry; Sweep
- **Remaining / acceptance:** Not a chat; status buttons not browser-tested

## `/favourites`
- **Files:** `app/favourites/page.tsx`
- **Purpose:** Saved listings
- **Audience / authorization:** Signed-in, verified user. Database RLS plus SQL function checks.
- **Components:** `app/actions/account`, `components/action-form`, `components/page-shell`, `lib/server/db`, `lib/server/session`
- **Data / API:** my_favourites
- **Controls:** remove
- **States:** empty / unavailable item
- **SEO:** noindex
- **Evidence:** Journey: saved item listed; Sweep
- **Remaining / acceptance:** -

## `/forgot-password`
- **Files:** `app/forgot-password/page.tsx`
- **Purpose:** Request reset
- **Audience / authorization:** Public. Public data only; no private fields.
- **Components:** `components/auth-form`, `components/auth-ui`, `lib/auth`
- **Data / API:** requestPasswordReset
- **Controls:** email
- **States:** neutral success / limited
- **SEO:** noindex
- **Evidence:** Journey: reset requested
- **Remaining / acceptance:** -

## `/grievance`
- **Files:** `app/grievance/page.tsx`
- **Purpose:** Policy (draft)
- **Audience / authorization:** Public. Public data only; no private fields.
- **Components:** `components/legal/policy-page`
- **Data / API:** lib/policies; officer env
- **Controls:** related links
- **States:** draft notice shown
- **SEO:** noindex
- **Evidence:** Build only
- **Remaining / acceptance:** Counsel and owner approval

## `/guides/[slug]`
- **Files:** `app/guides/[slug]/page.tsx`
- **Purpose:** Guide article
- **Audience / authorization:** Public. Public data only; no private fields.
- **Components:** `lib/guides`
- **Data / API:** lib/guides
- **Controls:** links
- **States:** 404 unknown
- **SEO:** Indexable
- **Evidence:** Build only
- **Remaining / acceptance:** -

## `/guides`
- **Files:** `app/guides/page.tsx`
- **Purpose:** Guide index
- **Audience / authorization:** Public. Public data only; no private fields.
- **Components:** `lib/guides`
- **Data / API:** lib/guides
- **Controls:** links
- **States:** static
- **SEO:** Indexable
- **Evidence:** Build only
- **Remaining / acceptance:** -

## `/help`
- **Files:** `app/help/page.tsx`
- **Purpose:** FAQ
- **Audience / authorization:** Public. Public data only; no private fields.
- **Components:** `lib/content`
- **Data / API:** lib/content
- **Controls:** disclosures
- **States:** static
- **SEO:** Indexable
- **Evidence:** Sweep
- **Remaining / acceptance:** Response promises need operations

## `/how-it-works`
- **Files:** `app/how-it-works/page.tsx`
- **Purpose:** Process and ranking explanation
- **Audience / authorization:** Public. Public data only; no private fields.
- **Components:** page only
- **Data / API:** static
- **Controls:** anchor #ranking
- **States:** static
- **SEO:** Indexable
- **Evidence:** Sweep
- **Remaining / acceptance:** Legal review of ranking disclosure

## `/listing-unavailable`
- **Files:** `app/listing-unavailable/page.tsx`
- **Purpose:** Listing gone
- **Audience / authorization:** Public. Public data only; no private fields.
- **Components:** `components/system-state-page`
- **Data / API:** none
- **Controls:** recovery links
- **States:** static
- **SEO:** noindex
- **Evidence:** Build only
- **Remaining / acceptance:** Status pages do not assert server state

## `/listing/[slug]`
- **Files:** `app/listing/[slug]/page.tsx`
- **Purpose:** Public listing
- **Audience / authorization:** Public. Public data only; no private fields.
- **Components:** `app/actions/account`, `components/action-form`, `components/listing-card`, `components/listing-contact`, `lib/auth`, `lib/server/db`, `lib/server/env`, `lib/server/listings`, `lib/server/session`
- **Data / API:** getListing as anon; favourites; reveal_contact; create_enquiry; report_listing; view beacon
- **Controls:** reveal contact, Call, WhatsApp, save, enquiry form, report
- **States:** published only; 404 otherwise; signed-out prompts
- **SEO:** Indexed when published; noindex when unavailable
- **Evidence:** Journey: save, enquire; Sweep
- **Remaining / acceptance:** Call/WhatsApp reveal and report have database tests only

## `/locations/[city]/[category]`
- **Files:** `app/locations/[city]/[category]/page.tsx`
- **Purpose:** City + category results
- **Audience / authorization:** Public. Public data only; no private fields.
- **Components:** `components/search-results`, `lib/locations`, `lib/marketplace`, `lib/search-params`, `lib/server/listings`
- **Data / API:** searchListings
- **Controls:** pager
- **States:** results / empty / 404
- **SEO:** Canonical; indexed only with 3+ published listings
- **Evidence:** Build only
- **Remaining / acceptance:** Fixed city list

## `/locations/[city]`
- **Files:** `app/locations/[city]/page.tsx`
- **Purpose:** City results
- **Audience / authorization:** Public. Public data only; no private fields.
- **Components:** `components/search-results`, `components/site`, `lib/locations`, `lib/marketplace`, `lib/search-params`, `lib/server/listings`
- **Data / API:** searchListings by city
- **Controls:** category links, pager
- **States:** results / empty / 404
- **SEO:** Canonical; indexed only with 3+ published listings
- **Evidence:** Sweep
- **Remaining / acceptance:** Fixed city list

## `/login`
- **Files:** `app/login/page.tsx`
- **Purpose:** Sign in
- **Audience / authorization:** Public. Public data only; no private fields.
- **Components:** `components/auth-form`, `components/auth-ui`, `lib/auth`
- **Data / API:** auth action signIn
- **Controls:** email, password, reveal
- **States:** invalid / unverified / success
- **SEO:** noindex
- **Evidence:** Journey: sign in, wrong password, safe return path; Sweep
- **Remaining / acceptance:** MFA not offered

## `/maintenance`
- **Files:** `app/maintenance/page.tsx`
- **Purpose:** Service unconfigured
- **Audience / authorization:** Public. Public data only; no private fields.
- **Components:** `components/system-state-page`
- **Data / API:** none
- **Controls:** recovery links
- **States:** static
- **SEO:** noindex
- **Evidence:** Build only
- **Remaining / acceptance:** Status pages do not assert server state

## `/my-listings/[id]/edit`
- **Files:** `app/my-listings/[id]/edit/page.tsx`
- **Purpose:** Edit, photos, preview, submit
- **Audience / authorization:** Signed-in, verified user. Database RLS plus SQL function checks.
- **Components:** `app/actions/account`, `components/action-form`, `components/listing-card`, `components/listing-form`, `components/page-shell`, `components/photo-manager`, `lib/listing-actions`, `lib/server/listings`, `lib/server/session`, `lib/validation`
- **Data / API:** save_listing, /api/listings/[id]/images, changeImage, listing_transition
- **Controls:** all fields, upload, cover, remove, state buttons
- **States:** version conflict, rejected reason, 404 for others
- **SEO:** noindex
- **Evidence:** Journey: upload (bad file rejected, EXIF stripped), submit; Sweep
- **Remaining / acceptance:** -

## `/my-listings`
- **Files:** `app/my-listings/page.tsx`
- **Purpose:** Seller list and quota
- **Audience / authorization:** Signed-in, verified user. Database RLS plus SQL function checks.
- **Components:** `app/actions/account`, `components/action-form`, `components/listing-card`, `components/page-shell`, `lib/listing-actions`, `lib/server/db`, `lib/server/listings`, `lib/server/session`
- **Data / API:** myListings, my_plan, listing_transition
- **Controls:** status filter, edit, view, pause, resume, sold, delete
- **States:** per-status, empty, quota message
- **SEO:** noindex
- **Evidence:** Journey: signed-out redirect; Sweep
- **Remaining / acceptance:** Pause/sold/renew buttons have database coverage only

## `/`
- **Files:** `app/page.tsx`
- **Purpose:** Home: search, categories, newest listings
- **Audience / authorization:** Public. Public data only; no private fields.
- **Components:** `components/recent-listings`, `components/site`
- **Data / API:** recentListings (published, RLS anon)
- **Controls:** search box, category links, seller CTAs
- **States:** listings / empty / temporarily unavailable
- **SEO:** Indexable
- **Evidence:** Sweep
- **Remaining / acceptance:** Performance not measured

## `/post-ad`
- **Files:** `app/post-ad/page.tsx`
- **Purpose:** New draft
- **Audience / authorization:** Signed-in, verified user. Database RLS plus SQL function checks.
- **Components:** `components/listing-form`, `components/page-shell`, `lib/server/listings`, `lib/server/session`
- **Data / API:** saveListing
- **Controls:** category, title, description, price, condition, location
- **States:** validation / redirect to edit
- **SEO:** noindex
- **Evidence:** Journey: save draft; Sweep
- **Remaining / acceptance:** -

## `/pricing`
- **Files:** `app/pricing/page.tsx`
- **Purpose:** Plan comparison
- **Audience / authorization:** Public. Public data only; no private fields.
- **Components:** `lib/marketplace`
- **Data / API:** static contract constants
- **Controls:** plan links ("Start Premium" -> `/subscription`)
- **States:** static
- **SEO:** Indexable
- **Evidence:** Sweep
- **Remaining / acceptance:** GST wording is an owner decision; footnote notes checkout opens only after approval

## `/privacy`
- **Files:** `app/privacy/page.tsx`
- **Purpose:** Policy (draft)
- **Audience / authorization:** Public. Public data only; no private fields.
- **Components:** `components/legal/policy-page`
- **Data / API:** lib/policies
- **Controls:** related links
- **States:** draft notice shown
- **SEO:** noindex
- **Evidence:** Sweep
- **Remaining / acceptance:** Counsel and owner approval

## `/profile`
- **Files:** `app/profile/page.tsx`
- **Purpose:** Public profile and private contact preferences
- **Audience / authorization:** Signed-in, verified user. Database RLS plus SQL function checks.
- **Components:** `app/actions/account`, `components/action-form`, `components/page-shell`, `lib/locations`, `lib/server/db`, `lib/server/session`
- **Data / API:** update_profile
- **Controls:** display name, username, bio, location, phone, four toggles
- **States:** validation / saved
- **SEO:** noindex
- **Evidence:** Sweep
- **Remaining / acceptance:** No avatar upload; phone not OTP-verified

## `/prohibited-items`
- **Files:** `app/prohibited-items/page.tsx`
- **Purpose:** Policy (draft)
- **Audience / authorization:** Public. Public data only; no private fields.
- **Components:** `components/legal/policy-page`
- **Data / API:** lib/policies
- **Controls:** related links
- **States:** draft notice shown
- **SEO:** noindex
- **Evidence:** Build only
- **Remaining / acceptance:** Counsel and owner approval

## `/rate-limited`
- **Files:** `app/rate-limited/page.tsx`
- **Purpose:** Limit explanation
- **Audience / authorization:** Public. Public data only; no private fields.
- **Components:** `components/system-state-page`
- **Data / API:** none
- **Controls:** recovery links
- **States:** static
- **SEO:** noindex
- **Evidence:** Build only
- **Remaining / acceptance:** Status pages do not assert server state

## `/refund-policy`
- **Files:** `app/refund-policy/page.tsx`
- **Purpose:** Policy (draft)
- **Audience / authorization:** Public. Public data only; no private fields.
- **Components:** `components/legal/policy-page`
- **Data / API:** lib/policies
- **Controls:** related links
- **States:** draft notice shown
- **SEO:** noindex
- **Evidence:** Build only
- **Remaining / acceptance:** Counsel and owner approval

## `/register`
- **Files:** `app/register/page.tsx`
- **Purpose:** Create account
- **Audience / authorization:** Public. Public data only; no private fields.
- **Components:** `components/auth-form`, `components/auth-ui`, `lib/auth`
- **Data / API:** auth action register
- **Controls:** name, email, password, confirm, consent, reveal
- **States:** validation / neutral success
- **SEO:** noindex
- **Evidence:** Journey: register + emailed link; Sweep
- **Remaining / acceptance:** Real Supabase delivery unverified

## `/reset-password`
- **Files:** `app/reset-password/page.tsx`
- **Purpose:** Set new password
- **Audience / authorization:** Public. Public data only; no private fields.
- **Components:** `components/auth-form`, `components/auth-ui`
- **Data / API:** updatePassword (session required)
- **Controls:** password, confirm
- **States:** expired link / success
- **SEO:** noindex
- **Evidence:** Journey: password changed
- **Remaining / acceptance:** -

## `/safety-tips`
- **Files:** `app/safety-tips/page.tsx`
- **Purpose:** Safety advice
- **Audience / authorization:** Public. Public data only; no private fields.
- **Components:** page only
- **Data / API:** static
- **Controls:** links
- **States:** static
- **SEO:** Indexable
- **Evidence:** Build only
- **Remaining / acceptance:** -

## `/saved`
- **Files:** `app/saved/page.tsx`
- **Purpose:** Legacy alias
- **Audience / authorization:** Public. Public data only; no private fields.
- **Components:** page only
- **Data / API:** redirect to /favourites
- **Controls:** -
- **States:** -
- **SEO:** Indexable
- **Evidence:** Build only
- **Remaining / acceptance:** -

## `/search`
- **Files:** `app/search/page.tsx`
- **Purpose:** Keyword search
- **Audience / authorization:** Public. Public data only; no private fields.
- **Components:** `components/listing-filters`, `components/search-results`, `components/site`, `lib/search-params`
- **Data / API:** full-text search; separate Sponsored block
- **Controls:** search, filters, sort, pager
- **States:** results / empty / unavailable
- **SEO:** noindex
- **Evidence:** Journey: pending hidden; approved found; Sweep
- **Remaining / acceptance:** Relevance not tuned on real data; noindex

## `/seller/[username]`
- **Files:** `app/seller/[username]/page.tsx`
- **Purpose:** Public seller profile
- **Audience / authorization:** Public. Public data only; no private fields.
- **Components:** `components/listing-card`, `components/page-shell`, `lib/server/db`, `lib/server/env`, `lib/server/listings`
- **Data / API:** public_profiles view + published listings
- **Controls:** listing links
- **States:** found / 404
- **SEO:** noindex
- **Evidence:** Build only
- **Remaining / acceptance:** Not covered by browser tests

## `/session-expired`
- **Files:** `app/session-expired/page.tsx`
- **Purpose:** Re-sign-in
- **Audience / authorization:** Public. Public data only; no private fields.
- **Components:** `components/system-state-page`
- **Data / API:** none
- **Controls:** recovery links
- **States:** static
- **SEO:** noindex
- **Evidence:** Build only
- **Remaining / acceptance:** Status pages do not assert server state

## `/settings`
- **Files:** `app/settings/page.tsx`
- **Purpose:** Password, data, deactivation
- **Audience / authorization:** Signed-in, verified user. Database RLS plus SQL function checks.
- **Components:** `app/actions/account`, `app/actions/auth`, `components/action-form`, `components/page-shell`, `lib/server/session`
- **Data / API:** updatePassword, export, ticket, deactivate_account
- **Controls:** password, download, request, deactivate, sign out
- **States:** success / error
- **SEO:** noindex
- **Evidence:** Journey: session shown, sign out; Sweep
- **Remaining / acceptance:** No email change; erasure is a manual request

## `/subscription`
- **Files:** `app/subscription/page.tsx`, `components/billing/subscription-controls.tsx`
- **Purpose:** Premium status and Subscription Checkout: active period + cancel-at-period-end, verified-awaiting-first-charge, resume-or-start checkout, or the fail-closed notice when the payments gate is shut.
- **Audience / authorization:** Signed-in, verified user. Database RLS plus SQL function checks; checkout POST re-checks the gate server-side.
- **Components:** `components/billing/subscription-controls` (nonce-loaded Razorpay Checkout.js), `lib/server/env` gate
- **Data / API:** my_plan, my_subscription; POST `/api/billing/checkout`, `/api/billing/verify`, `/api/billing/cancel`
- **Controls:** Start Premium (opens Checkout), Cancel (at period end only)
- **States:** gate closed notice / free start / checkout in progress / resume checkout / awaiting first charge / active + cancel / cancelled-not-renewing
- **SEO:** noindex
- **Evidence:** Sweep; Journey (gate-closed notice + checkout 403)
- **Remaining / acceptance:** Real Checkout.js rendering needs a Razorpay Test Mode account (staging gate); browser callbacks are never trusted — activation only via webhook/verify against provider truth

## `/terms`
- **Files:** `app/terms/page.tsx`
- **Purpose:** Policy (draft)
- **Audience / authorization:** Public. Public data only; no private fields.
- **Components:** `components/legal/policy-page`
- **Data / API:** lib/policies
- **Controls:** related links
- **States:** draft notice shown
- **SEO:** noindex
- **Evidence:** Build only
- **Remaining / acceptance:** Counsel and owner approval

## `/unauthorized`
- **Files:** `app/unauthorized/page.tsx`
- **Purpose:** No permission
- **Audience / authorization:** Public. Public data only; no private fields.
- **Components:** `components/system-state-page`
- **Data / API:** none
- **Controls:** recovery links
- **States:** static
- **SEO:** noindex
- **Evidence:** Build only
- **Remaining / acceptance:** Status pages do not assert server state

## `/verify-email`
- **Files:** `app/verify-email/page.tsx`
- **Purpose:** Resend verification
- **Audience / authorization:** Public. Public data only; no private fields.
- **Components:** `components/auth-ui`, `components/resend-form`
- **Data / API:** resendVerification
- **Controls:** email
- **States:** neutral success
- **SEO:** noindex
- **Evidence:** Build only
- **Remaining / acceptance:** -

# Route handlers

| Handler | Purpose | Protection | Evidence |
|---|---|---|---|
| `/api/contact` | store ticket | same-origin, size cap, honeypot, IP and email limits | Journey + cross-site 403 |
| `/api/listings/[id]/images` | upload photo | same-origin, session, ownership, limit, re-encode, 5-photo constraint | Journey |
| `/api/listings/view` | count view | same-origin, bot filter, daily dedupe | Exercised, not asserted |
| `/api/account/export` | own data | session, RLS, 5/hour | Build only |
| `/api/cron/outbox` | send email, expire, **reconcile Razorpay subscriptions** | bearer secret, timing-safe | 401 asserted; success path not run |
| `/api/webhooks/resend` | delivery events | Svix signature, event dedupe | 503 when unconfigured asserted; dedupe tested in DB; signed request not tested |
| `/api/webhooks/razorpay` | subscription lifecycle events | raw-body HMAC-SHA256, event-id idempotency, gate+plan+mode checks, durable receipt before 2xx | Journey: 503 unconfigured; DB: receipt idempotency, apply matrix; signed request not testable without a Razorpay account |
| `/api/billing/checkout` | create Subscription Checkout attempt | same-origin, payments gate, verified viewer, hourly limit, server-side plan contract check, idempotency key, one-open-attempt lock | Journey: 403 `not_configured` while gate closed; DB: idempotency/conflict/concurrency |
| `/api/billing/verify` | verify signed checkout result against provider | same-origin, gate, server-stored subscription id, HMAC `payment_id\|subscription_id`, provider plan check | Unit: signature matrix; DB: `mark_checkout_verified` ownership; provider call itself needs Test Mode |
| `/api/billing/cancel` | cancel at period end only | same-origin, gate, session, owner-bound `request_subscription_cancel` | DB: owner-bound intent |
| `/api/health` | readiness | status only | Used by test harness |
| `/auth/callback` | PKCE exchange | safe return path | Journey |
| `/auth/confirm` | token-hash verify | type allow-list | Build only |
| `/media/[id]` | photo bytes | RLS visibility, private bucket | Loaded by sweep; denial covered at DB level only |
