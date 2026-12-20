# ORINDLE Public Stage — Page Design Manifest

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
| [GUIDES_INDEX_DESIGN.md](pages/GUIDES_INDEX_DESIGN.md) | `/guides` | Guides index | Implemented; empty until CMS content |
| [GUIDE_DETAIL_DESIGN.md](pages/GUIDE_DETAIL_DESIGN.md) | `/guides/[slug]` | Guide detail | Implemented; unpublished state |
| [ABOUT_DESIGN.md](pages/ABOUT_DESIGN.md) | `/about` | About | Implemented; verified facts only |
| [HELP_DESIGN.md](pages/HELP_DESIGN.md) | `/help` | Help centre | Implemented; searchable local FAQ |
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

## Stage 3 — Authenticated dashboard frontend only

There are **13 requested dashboard route surfaces**, plus one shared shell specification and one deactivation-state specification that is explicitly not a route: 15 separate 18-part documents. This reconciles the checklist count: shell + deactivation + all 13 routes = 15; no requested surface is omitted.

| File | Route/state | Page | Current state |
|---|---|---|---|
| [DASHBOARD_OVERVIEW_DESIGN.md](pages/DASHBOARD_OVERVIEW_DESIGN.md) | `/dashboard` | Overview | Implemented; all metrics truthfully unavailable |
| [DASHBOARD_LISTINGS_DESIGN.md](pages/DASHBOARD_LISTINGS_DESIGN.md) | `/dashboard/listings` | My listings | Implemented; no records or owner actions fabricated |
| [DASHBOARD_LISTING_NEW_DESIGN.md](pages/DASHBOARD_LISTING_NEW_DESIGN.md) | `/dashboard/listings/new` | Create listing | Local-only form preview; save/upload disabled |
| [DASHBOARD_LISTING_EDIT_DESIGN.md](pages/DASHBOARD_LISTING_EDIT_DESIGN.md) | `/dashboard/listings/[id]/edit` | Edit listing | Implemented; lookup/ownership unavailable |
| [DASHBOARD_FAVOURITES_DESIGN.md](pages/DASHBOARD_FAVOURITES_DESIGN.md) | `/dashboard/favourites` | Favourites | Implemented; no saved records asserted |
| [DASHBOARD_ENQUIRIES_DESIGN.md](pages/DASHBOARD_ENQUIRIES_DESIGN.md) | `/dashboard/enquiries` | Enquiries | Implemented; no message history/actions |
| [DASHBOARD_ANALYTICS_DESIGN.md](pages/DASHBOARD_ANALYTICS_DESIGN.md) | `/dashboard/analytics` | Analytics | Implemented; no fabricated zero metrics |
| [DASHBOARD_SUBSCRIPTION_DESIGN.md](pages/DASHBOARD_SUBSCRIPTION_DESIGN.md) | `/dashboard/subscription` | Subscription | Exact plan terms; state/checkout unavailable |
| [DASHBOARD_BILLING_DESIGN.md](pages/DASHBOARD_BILLING_DESIGN.md) | `/dashboard/billing` | Billing history | Implemented; no transaction rows asserted |
| [DASHBOARD_PROFILE_DESIGN.md](pages/DASHBOARD_PROFILE_DESIGN.md) | `/dashboard/profile` | Profile | Implemented; no identity/verification asserted |
| [DASHBOARD_SETTINGS_DESIGN.md](pages/DASHBOARD_SETTINGS_DESIGN.md) | `/dashboard/settings` | Settings | Implemented; preference/deactivation unavailable |
| [DASHBOARD_NOTIFICATIONS_DESIGN.md](pages/DASHBOARD_NOTIFICATIONS_DESIGN.md) | `/dashboard/notifications` | Notifications | Implemented; no unread count/history asserted |
| [DASHBOARD_SUPPORT_DESIGN.md](pages/DASHBOARD_SUPPORT_DESIGN.md) | `/dashboard/support` | Support | Help links work; ticket state unavailable |
| [DASHBOARD_SHELL_DESIGN.md](pages/DASHBOARD_SHELL_DESIGN.md) | Shared across `/dashboard/*` | Account shell | Implemented preview shell; not an auth boundary |
| [DASHBOARD_DEACTIVATION_STATE_DESIGN.md](pages/DASHBOARD_DEACTIVATION_STATE_DESIGN.md) | State within `/dashboard/settings`, no new route | Deactivation | Documented; disabled, no account mutation |

## Included design governance
- [`ORINDLE_DESIGN_SYSTEM.md`](ORINDLE_DESIGN_SYSTEM.md) operationalizes the supplied skill.
- [`ORINDAL_DESIGN_SKILL_SOURCE.md`](ORINDAL_DESIGN_SKILL_SOURCE.md) preserves the original attached source.
- [`DESIGN_RESEARCH_INDEX.md`](DESIGN_RESEARCH_INDEX.md) records research reviewed and application.
- [`components/COMPONENT_CATALOG.md`](components/COMPONENT_CATALOG.md) describes shared implementation primitives.
- [`PAGE_DESIGN_TEMPLATE.md`](PAGE_DESIGN_TEMPLATE.md) is the required 18-section format.

- `pages/NOT_FOUND_DESIGN.md` — shared unknown-route recovery view (`app/not-found.tsx`), an additional system page outside the 17 user-facing route families.
