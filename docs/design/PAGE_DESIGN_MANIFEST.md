# ORINDLE Public Stage — Page Design Manifest

> 2026-12-22: routes are now server-backed. Per-page design notes describe layout intent; their "unavailable/preview" statements are historical. Current behaviour: `docs/repair/ROUTE_BY_ROUTE_AUDIT.md`.


This stage covers 17 public routes. Each listed route has a separate design specification following the 18-part template. Dynamic routes have explicit empty/unavailable behavior until a real data source exists.

| File | Route | Page | Current state |
|---|---|---|---|
| [HOME_DESIGN.md](pages/HOME_DESIGN.md) | `/` | Homepage | Implemented; listings empty |
| [CATEGORIES_INDEX_DESIGN.md](pages/CATEGORIES_INDEX_DESIGN.md) | `/categories` | Categories index | Implemented; starter taxonomy |
| [CATEGORY_DETAIL_DESIGN.md](pages/CATEGORY_DETAIL_DESIGN.md) | `/categories/[slug]` | Category detail | Implemented; listings empty |
| [SEARCH_DESIGN.md](pages/SEARCH_DESIGN.md) | `/search` | Search results | Implemented; URL filters; no data |
| [LISTING_DETAIL_DESIGN.md](pages/LISTING_DETAIL_DESIGN.md) | `/listing/[slug]` | Listing detail | Implemented; unavailable state |
| [SELLER_PROFILE_DESIGN.md](pages/SELLER_PROFILE_DESIGN.md) | `/seller/[username]` | Seller profile | Implemented; unavailable state |
| [PRICING_DESIGN.md](pages/PRICING_DESIGN.md) | `/pricing` | Pricing | Implemented; exact product contract |
| [HOW_IT_WORKS_DESIGN.md](pages/HOW_IT_WORKS_DESIGN.md) | `/how-it-works` | How it works | Implemented |
| [GUIDES_INDEX_DESIGN.md](pages/GUIDES_INDEX_DESIGN.md) | `/guides` | Guides index | Implemented; four static practical guides |
| [GUIDE_DETAIL_DESIGN.md](pages/GUIDE_DETAIL_DESIGN.md) | `/guides/[slug]` | Guide detail | Implemented; four static articles |
| [ABOUT_DESIGN.md](pages/ABOUT_DESIGN.md) | `/about` | About | Implemented; verified facts only |
| [HELP_DESIGN.md](pages/HELP_DESIGN.md) | `/help` | Help centre | Implemented; local FAQ with no search card |
| [SAFETY_TIPS_DESIGN.md](pages/SAFETY_TIPS_DESIGN.md) | `/safety-tips` | Safety tips | Implemented; no guarantee claims |
| [CONTACT_DESIGN.md](pages/CONTACT_DESIGN.md) | `/contact` | Contact | Implemented; endpoint honestly unavailable |
| [SAVED_LISTINGS_DESIGN.md](pages/SAVED_LISTINGS_DESIGN.md) | `/saved` | Saved listings | Implemented; auth unavailable |
| [CITY_LANDING_DESIGN.md](pages/CITY_LANDING_DESIGN.md) | `/locations/[city]` | City landing | Implemented; no inventory/noindex |
| [CITY_CATEGORY_LANDING_DESIGN.md](pages/CITY_CATEGORY_LANDING_DESIGN.md) | `/locations/[city]/[category]` | City/category landing | Implemented; no inventory/noindex |

## Stage 2 — Authentication frontend and states

Seven frontend routes and one session-state specification. Authentication is presentation and local validation only; no provider request or successful session/account mutation is implemented. Every page design follows the mandatory 18-part template.

| File | Route/state | Page | Current state |
|---|---|---|---|
| [LOGIN_DESIGN.md](pages/LOGIN_DESIGN.md) | `/login` | Sign in | Frontend-only; no credentials sent |
| [REGISTER_DESIGN.md](pages/REGISTER_DESIGN.md) | `/register` | Create account | Frontend-only; no account/email created |
| [FORGOT_PASSWORD_DESIGN.md](pages/FORGOT_PASSWORD_DESIGN.md) | `/forgot-password` | Password recovery request | Frontend-only; no email sent; no account lookup |
| [RESET_PASSWORD_DESIGN.md](pages/RESET_PASSWORD_DESIGN.md) | `/reset-password` | Set new password | Frontend-only; no token/session validation or password update |
| [VERIFY_EMAIL_DESIGN.md](pages/VERIFY_EMAIL_DESIGN.md) | `/verify-email` | Verification status | Explanatory state; no email/account confirmation |
| [AUTH_CALLBACK_DESIGN.md](pages/AUTH_CALLBACK_DESIGN.md) | `/auth/callback` | Provider callback boundary | Does not exchange or expose callback parameters |
| [AUTH_ERROR_DESIGN.md](pages/AUTH_ERROR_DESIGN.md) | `/auth/error` | Auth/error/permission recovery | Safe static reason allowlist; not an authorization control |
| [SESSION_STATE_DESIGN.md](pages/SESSION_STATE_DESIGN.md) | No new route; `/auth/error?reason=...` | Sign-out/expired/revoked session states | Documented only; no session or sign-out implementation |

## Seller dashboard retirement — focused marketplace account routes

Seller dashboard route specs are now historical/superseded (each file has a retirement banner). The seller dashboard shell/sidebar and `/dashboard/**` page tree have been removed. These canonical destinations use the shared marketplace chrome and show honest unavailable states where backend services are absent. `/admin/**` is a separate protected documentation area and remains untouched.

| File | Route/component | Current state |
|---|---|---|
| [SELLER_HEADER_DESIGN.md](pages/SELLER_HEADER_DESIGN.md) | Shared marketplace header | Public/signed-out state only because no verified session exists. |
| [SELLER_POST_AD_DESIGN.md](pages/SELLER_POST_AD_DESIGN.md) | `/post-ad` | Four-step local-only composer; no save/upload/publish. |
| [SELLER_MY_LISTINGS_DESIGN.md](pages/SELLER_MY_LISTINGS_DESIGN.md) | `/my-listings` | Unavailable; no auth or listing service. |
| [SELLER_EDIT_LISTING_DESIGN.md](pages/SELLER_EDIT_LISTING_DESIGN.md) | `/my-listings/[id]/edit` | Ownership unavailable; ID not disclosed. |
| [SELLER_FAVOURITES_DESIGN.md](pages/SELLER_FAVOURITES_DESIGN.md) | `/favourites` | Unavailable; no favourites persistence. |
| [SELLER_ENQUIRIES_DESIGN.md](pages/SELLER_ENQUIRIES_DESIGN.md) | `/enquiries` | Unavailable; no participant-safe messaging. |
| [SELLER_ACCOUNT_PROFILE_DESIGN.md](pages/SELLER_ACCOUNT_PROFILE_DESIGN.md) | `/profile` | Unavailable; no profile/auth source. |
| [SELLER_SUBSCRIPTION_DESIGN.md](pages/SELLER_SUBSCRIPTION_DESIGN.md) | `/subscription` | Contract terms only; no account plan or provider. |
| [SELLER_BILLING_DESIGN.md](pages/SELLER_BILLING_DESIGN.md) | `/billing` | Unavailable; no billing ledger/provider. |
| [SELLER_ANALYTICS_DESIGN.md](pages/SELLER_ANALYTICS_DESIGN.md) | `/analytics` | Unavailable; no event source or revenue claims. |
| [SELLER_SETTINGS_DESIGN.md](pages/SELLER_SETTINGS_DESIGN.md) | `/settings` | Unavailable; no preferences/account lifecycle service. |

The former 15 Stage 3 documents `DASHBOARD_*_DESIGN.md` remain in the repository with **retired/superseded** banners to preserve traceability; they no longer describe active routes. Redirect map and implementation plan: `docs/design/SELLER_DASHBOARD_RETIREMENT_PLAN.md`.

## Stage 4 — Admin operations frontend only

The requested scope comprises **20 route pages plus a shared shell = 21 separate 18-part specifications**. No staff identity/session, admin API, role system or operational data source exists. Pages show unavailable rather than fake data; this is not a secure/launch-ready admin console. All admin routes use noindex metadata and remain excluded from the public sitemap; this is not authorization.

| File | Route | Page | Current state |
|---|---|---|---|
| [ADMIN_SHELL_DESIGN.md](pages/ADMIN_SHELL_DESIGN.md) | Shared `/admin/*` | Staff operations shell | Implemented; no auth boundary |
| [ADMIN_OVERVIEW_DESIGN.md](pages/ADMIN_OVERVIEW_DESIGN.md) | `/admin` | Operations overview | Implemented; no metrics/data |
| [ADMIN_LISTINGS_DESIGN.md](pages/ADMIN_LISTINGS_DESIGN.md) | `/admin/listings` | All listings | Implemented; unavailable |
| [ADMIN_LISTING_DETAIL_DESIGN.md](pages/ADMIN_LISTING_DETAIL_DESIGN.md) | `/admin/listings/[id]` | Listing detail | Implemented; unavailable |
| [ADMIN_PENDING_LISTINGS_DESIGN.md](pages/ADMIN_PENDING_LISTINGS_DESIGN.md) | `/admin/listings/pending` | Pending moderation | Implemented; unavailable |
| [ADMIN_REPORTED_LISTINGS_DESIGN.md](pages/ADMIN_REPORTED_LISTINGS_DESIGN.md) | `/admin/listings/reported` | Reported listings | Implemented; unavailable |
| [ADMIN_REMOVED_LISTINGS_DESIGN.md](pages/ADMIN_REMOVED_LISTINGS_DESIGN.md) | `/admin/listings/removed` | Removed/rejected listings | Implemented; unavailable |
| [ADMIN_USERS_DESIGN.md](pages/ADMIN_USERS_DESIGN.md) | `/admin/users` | Users | Implemented; unavailable |
| [ADMIN_USER_DETAIL_DESIGN.md](pages/ADMIN_USER_DETAIL_DESIGN.md) | `/admin/users/[id]` | User detail | Implemented; unavailable |
| [ADMIN_CATEGORIES_DESIGN.md](pages/ADMIN_CATEGORIES_DESIGN.md) | `/admin/categories` | Categories | Implemented; unavailable |
| [ADMIN_SUBSCRIPTIONS_DESIGN.md](pages/ADMIN_SUBSCRIPTIONS_DESIGN.md) | `/admin/subscriptions` | Subscriptions | Implemented; verified billing absent |
| [ADMIN_PAYMENTS_DESIGN.md](pages/ADMIN_PAYMENTS_DESIGN.md) | `/admin/payments` | Payments | Implemented; no ledger/provider |
| [ADMIN_FEATURED_DESIGN.md](pages/ADMIN_FEATURED_DESIGN.md) | `/admin/featured` | Featured listings | Implemented; entitlement service absent |
| [ADMIN_REPORTS_DESIGN.md](pages/ADMIN_REPORTS_DESIGN.md) | `/admin/reports` | Reports/complaints | Implemented; unavailable |
| [ADMIN_SUPPORT_DESIGN.md](pages/ADMIN_SUPPORT_DESIGN.md) | `/admin/support` | Support inbox | Implemented; no cases/provider |
| [ADMIN_CONTACT_MESSAGES_DESIGN.md](pages/ADMIN_CONTACT_MESSAGES_DESIGN.md) | `/admin/contact-messages` | Contact messages | Implemented; no persistence/delivery source |
| [ADMIN_CONTENT_DESIGN.md](pages/ADMIN_CONTENT_DESIGN.md) | `/admin/content` | Content management | Implemented; no CMS |
| [ADMIN_SEO_PAGES_DESIGN.md](pages/ADMIN_SEO_PAGES_DESIGN.md) | `/admin/seo-pages` | SEO pages | Implemented; no live inventory |
| [ADMIN_SETTINGS_DESIGN.md](pages/ADMIN_SETTINGS_DESIGN.md) | `/admin/settings` | Settings | Implemented; no config service |
| [ADMIN_AUDIT_LOGS_DESIGN.md](pages/ADMIN_AUDIT_LOGS_DESIGN.md) | `/admin/audit-logs` | Audit logs | Implemented; no audit store |
| [ADMIN_SYSTEM_HEALTH_DESIGN.md](pages/ADMIN_SYSTEM_HEALTH_DESIGN.md) | `/admin/system-health` | System health | Implemented; no probes, health unknown |

Implementation boundary and typed proposal: `lib/admin-contracts.ts`, `lib/admin-pages.ts`. Prompt 6 security/API/data/audit integration handoff: [`PROMPT_6_ADMIN_HANDOFF.md`](PROMPT_6_ADMIN_HANDOFF.md). Client nav visibility and noindex metadata are not authorization.

## Stage 5 — Legal and system frontend (20 separate 18-part specifications)

The policy routes now contain user-facing summaries based on known ORINDLE product facts and the owner-provided no-refund and 1–4 hour support-response instructions. They remain noindex and omitted from the sitemap pending owner verification of missing operational details and qualified legal review. Recovery states remain static informational frontends, not backend outcomes.

| File | Route/state | Page | Current state |
|---|---|---|---|
| [TERMS_DESIGN.md](pages/TERMS_DESIGN.md) | `/terms` | Terms of Service | Product-grounded draft; legal review pending; noindex |
| [PRIVACY_DESIGN.md](pages/PRIVACY_DESIGN.md) | `/privacy` | Privacy Policy | Current frontend facts summarized; full data map/review pending; noindex |
| [COOKIES_DESIGN.md](pages/COOKIES_DESIGN.md) | `/cookies` | Cookie Policy | Source-level summary; production runtime audit pending; noindex |
| [REFUND_POLICY_DESIGN.md](pages/REFUND_POLICY_DESIGN.md) | `/refund-policy` | Refund and Cancellation | Owner-directed no-refunds rule stated; legal/billing review pending; noindex |
| [PROHIBITED_ITEMS_DESIGN.md](pages/PROHIBITED_ITEMS_DESIGN.md) | `/prohibited-items` | Prohibited Items | Practical rule summary; legal/moderation review pending; noindex |
| [COMMUNITY_GUIDELINES_DESIGN.md](pages/COMMUNITY_GUIDELINES_DESIGN.md) | `/community-guidelines` | Community Guidelines | Practical standards; enforcement workflow pending; noindex |
| [GRIEVANCE_DESIGN.md](pages/GRIEVANCE_DESIGN.md) | `/grievance` | Grievance Redressal | 1–4 hour response target stated; formal channel/ officer details pending; noindex |
| [UNAUTHORIZED_DESIGN.md](pages/UNAUTHORIZED_DESIGN.md) | `/unauthorized` | Access cannot be verified | Static status; no authz |
| [SESSION_EXPIRED_DESIGN.md](pages/SESSION_EXPIRED_DESIGN.md) | `/session-expired` | Session state unavailable | Static status; no session |
| [MAINTENANCE_DESIGN.md](pages/MAINTENANCE_DESIGN.md) | `/maintenance` | Service status unavailable | Static status; no health probe |
| [LISTING_UNAVAILABLE_DESIGN.md](pages/LISTING_UNAVAILABLE_DESIGN.md) | `/listing-unavailable` | Listing status unconfirmed | Static status; no listing lookup |
| [RATE_LIMITED_DESIGN.md](pages/RATE_LIMITED_DESIGN.md) | `/rate-limited` | Request limit unconfirmed | Static status; no limiter |
| [GLOBAL_ERROR_DESIGN.md](pages/GLOBAL_ERROR_DESIGN.md) | Root `app/error.tsx`, `app/global-error.tsx` | Global error recovery | Error boundary; no result claims |
| [CHECKOUT_SUCCESS_DESIGN.md](pages/CHECKOUT_SUCCESS_DESIGN.md) | `/checkout/success` | Payment success unverified | No verified charge/activation/receipt |
| [CHECKOUT_PENDING_DESIGN.md](pages/CHECKOUT_PENDING_DESIGN.md) | `/checkout/pending` | Payment status pending/unknown | No provider/webhook |
| [CHECKOUT_FAILED_DESIGN.md](pages/CHECKOUT_FAILED_DESIGN.md) | `/checkout/failed` | Payment failure unverified | No provider/webhook |
| [EMAIL_SENT_DESIGN.md](pages/EMAIL_SENT_DESIGN.md) | `/email/verification-sent` | Email send status unconfirmed | No delivery claim |
| [EMAIL_VERIFIED_DESIGN.md](pages/EMAIL_VERIFIED_DESIGN.md) | `/email/verified` | Email verification unconfirmed | No token/account mutation |
| [EMAIL_EXPIRED_DESIGN.md](pages/EMAIL_EXPIRED_DESIGN.md) | `/email/expired` | Email expiry unconfirmed | No token validation |
| [EMAIL_FAILED_DESIGN.md](pages/EMAIL_FAILED_DESIGN.md) | `/email/failed` | Email result unavailable | No delivery claim |

Existing specs extended in place: `HELP_DESIGN.md`, `SAFETY_TIPS_DESIGN.md`, `CONTACT_DESIGN.md`, `NOT_FOUND_DESIGN.md`, `AUTH_ERROR_DESIGN.md`, and `SESSION_STATE_DESIGN.md`. Publication gate: [`LEGAL_PUBLICATION_BLOCKERS.md`](LEGAL_PUBLICATION_BLOCKERS.md). Prompt 6 dependencies: [`PROMPT_6_LEGAL_SYSTEM_HANDOFF.md`](PROMPT_6_LEGAL_SYSTEM_HANDOFF.md).

**Stage 5 scope note:** Stage 1’s “17 public routes” count above remains the original public content scope. Stage 5 adds the 20 routes/states listed in its own section and extends selected existing specifications; it does not replace or remove prior route families.
