# File inventory and dependency map

Generated from tracked files (2026-12-22). Regenerate after structural changes.

## Layering

`app/` pages, actions and handlers -> `lib/server/*` (session, db, limits) -> PostgreSQL functions and RLS in `supabase/migrations/`. Client components call Server Actions or same-origin handlers only; the browser never talks to Supabase.

## npm dependencies

- Runtime: `@fontsource-variable/manrope` ^5.3.2, `@supabase/ssr` ^0.12.7, `@supabase/supabase-js` ^2.121.0, `@tailwindcss/postcss` ^4.0.0, `lucide-react` ^0.468.0, `next` ^15.2.0, `pg` ^8.23.1, `react` ^19.0.0, `react-dom` ^19.0.0, `server-only` ^0.0.1, `sharp` ^0.35.6, `zod` ^4.6.7
- Development: `@axe-core/playwright` ^4.14.1, `@eslint/eslintrc` ^3.2.0, `@sparticuz/chromium` ^158.0.1, `@types/node` ^22.13.0, `@types/pg` ^8.23.1, `@types/react` ^19.0.8, `@types/react-dom` ^19.0.3, `embedded-postgres` ^17.12.0-beta.19, `eslint` ^9.19.0, `eslint-config-next` ^15.2.0, `playwright-core` ^1.66.1, `tailwindcss` ^4.0.0, `tsx` ^4.23.16, `typescript` ^5.7.3

## Binary assets

| File | Bytes | Referenced by |
|---|---|---|
| `public/categories/electronics.webp` | 82764 | lib/marketplace.ts |
| `public/categories/extended/appliances.webp` | 57904 | no literal filename reference (may be built by path) |
| `public/categories/extended/beauty-wellness.webp` | 77694 | no literal filename reference (may be built by path) |
| `public/categories/extended/bicycles.webp` | 149074 | no literal filename reference (may be built by path) |
| `public/categories/extended/books-stationery.webp` | 153048 | no literal filename reference (may be built by path) |
| `public/categories/extended/cameras.webp` | 128940 | no literal filename reference (may be built by path) |
| `public/categories/extended/collectibles.webp` | 147154 | no literal filename reference (may be built by path) |
| `public/categories/extended/musical-instruments.webp` | 96226 | no literal filename reference (may be built by path) |
| `public/categories/extended/pet-supplies.webp` | 104734 | no literal filename reference (may be built by path) |
| `public/categories/extended/property.webp` | 175846 | no literal filename reference (may be built by path) |
| `public/categories/extended/travel-outdoor.webp` | 137540 | no literal filename reference (may be built by path) |
| `public/categories/fashion.webp` | 107400 | lib/marketplace.ts |
| `public/categories/furniture.webp` | 137456 | lib/marketplace.ts |
| `public/categories/home-living.webp` | 187800 | lib/marketplace.ts |
| `public/categories/jobs.webp` | 140844 | lib/marketplace.ts |
| `public/categories/kids.webp` | 158806 | lib/marketplace.ts |
| `public/categories/mobiles.webp` | 37454 | lib/marketplace.ts |
| `public/categories/sports-hobbies.webp` | 71716 | lib/marketplace.ts |
| `public/categories/tools-services.webp` | 72348 | lib/marketplace.ts |
| `public/categories/vehicles.webp` | 75812 | lib/marketplace.ts |
| `public/marketplace-hero-v2.webp` | 309830 | components/site.tsx |

## Source and other files

| File | Kind | Local imports |
|---|---|---|
| `.env.example` | root config/doc |  |
| `.github/workflows/ci.yml` | CI |  |
| `.gitignore` | root config/doc |  |
| `BUILD_STATUS.md` | root config/doc |  |
| `DECISIONS.md` | root config/doc |  |
| `MEMORY.md` | root config/doc |  |
| `README.md` | root config/doc |  |
| `ROUTE_INVENTORY.md` | root config/doc |  |
| `app/about/page.tsx` | page/app file |  |
| `app/actions/account.ts` | server actions | ./shared, @/components/action-form, @/lib/server/db, @/lib/server/email, @/lib/server/log, @/lib/server/request, @/lib/server/session, @/lib/supabase/server, @/lib/validation |
| `app/actions/admin.ts` | server actions | ./shared, @/components/action-form, @/lib/server/email, @/lib/validation |
| `app/actions/auth.ts` | server actions | ./shared, @/components/action-form, @/lib/auth, @/lib/server/env, @/lib/server/request, @/lib/supabase/server, @/lib/validation |
| `app/actions/shared.ts` | server actions | @/components/action-form, @/lib/errors, @/lib/server/db, @/lib/server/log, @/lib/server/session |
| `app/admin/admin.css` | page/app file |  |
| `app/admin/audit-logs/page.tsx` | page/app file | @/components/admin/staff-page |
| `app/admin/categories/page.tsx` | page/app file | @/components/admin/staff-page |
| `app/admin/contact-messages/page.tsx` | page/app file | @/components/admin/staff-page |
| `app/admin/content/page.tsx` | page/app file | @/components/admin/staff-page |
| `app/admin/featured/page.tsx` | page/app file | @/components/admin/staff-page |
| `app/admin/layout.tsx` | page/app file |  |
| `app/admin/listings/[id]/page.tsx` | page/app file | @/components/admin/staff-page |
| `app/admin/listings/page.tsx` | page/app file | @/components/admin/staff-page |
| `app/admin/listings/pending/page.tsx` | page/app file | @/components/admin/staff-page |
| `app/admin/listings/removed/page.tsx` | page/app file | @/components/admin/staff-page |
| `app/admin/listings/reported/page.tsx` | page/app file | @/components/admin/staff-page |
| `app/admin/page.tsx` | page/app file | @/components/admin/staff-page |
| `app/admin/payments/page.tsx` | page/app file | @/components/admin/staff-page |
| `app/admin/reports/page.tsx` | page/app file | @/components/admin/staff-page |
| `app/admin/seo-pages/page.tsx` | page/app file | @/components/admin/staff-page |
| `app/admin/settings/page.tsx` | page/app file | @/components/admin/staff-page |
| `app/admin/subscriptions/page.tsx` | page/app file | @/components/admin/staff-page |
| `app/admin/support/page.tsx` | page/app file | @/components/admin/staff-page |
| `app/admin/system-health/page.tsx` | page/app file | @/components/admin/staff-page |
| `app/admin/users/[id]/page.tsx` | page/app file | @/components/admin/staff-page |
| `app/admin/users/page.tsx` | page/app file | @/components/admin/staff-page |
| `app/analytics/page.tsx` | page/app file | @/components/page-shell, @/lib/server/db, @/lib/server/session |
| `app/api/account/export/route.ts` | route handler | @/lib/server/db, @/lib/server/log, @/lib/server/request, @/lib/server/session |
| `app/api/contact/route.ts` | route handler | @/lib/errors, @/lib/server/db, @/lib/server/email, @/lib/server/env, @/lib/server/log, @/lib/server/request, @/lib/server/session, @/lib/validation |
| `app/api/cron/outbox/route.ts` | route handler | @/lib/server/db, @/lib/server/email, @/lib/server/env, @/lib/server/log |
| `app/api/health/route.ts` | route handler | @/lib/server/db, @/lib/server/env, @/lib/server/log |
| `app/api/listings/[id]/images/route.ts` | route handler | @/lib/errors, @/lib/server/db, @/lib/server/env, @/lib/server/images, @/lib/server/log, @/lib/server/request, @/lib/server/session, @/lib/supabase/server, @/lib/validation |
| `app/api/listings/view/route.ts` | route handler | @/lib/server/db, @/lib/server/env, @/lib/server/log, @/lib/server/request, @/lib/server/session, @/lib/validation |
| `app/api/webhooks/resend/route.ts` | route handler | @/lib/server/db, @/lib/server/email, @/lib/server/env, @/lib/server/log |
| `app/app.css` | page/app file |  |
| `app/auth.css` | page/app file |  |
| `app/auth/callback/route.ts` | page/app file | @/lib/auth, @/lib/server/env, @/lib/supabase/server |
| `app/auth/confirm/route.ts` | page/app file | @/lib/auth, @/lib/server/env, @/lib/supabase/server |
| `app/auth/error/page.tsx` | page/app file | @/components/auth-ui |
| `app/billing/page.tsx` | page/app file | @/components/page-shell, @/lib/billing/money, @/lib/server/db, @/lib/server/session |
| `app/categories/[slug]/page.tsx` | page/app file | @/components/listing-filters, @/components/search-results, @/lib/marketplace, @/lib/search-params, @/lib/server/listings |
| `app/categories/page.tsx` | page/app file | @/components/site |
| `app/checkout/failed/page.tsx` | page/app file | @/components/system-state-page |
| `app/checkout/pending/page.tsx` | page/app file | @/components/system-state-page |
| `app/checkout/success/page.tsx` | page/app file | @/components/system-state-page |
| `app/community-guidelines/page.tsx` | page/app file | @/components/legal/policy-page |
| `app/contact/page.tsx` | page/app file | @/components/contact-form, @/lib/server/env |
| `app/cookies/page.tsx` | page/app file | @/components/legal/policy-page |
| `app/email/expired/page.tsx` | page/app file | @/components/system-state-page |
| `app/email/failed/page.tsx` | page/app file | @/components/system-state-page |
| `app/email/verification-sent/page.tsx` | page/app file | @/components/system-state-page |
| `app/email/verified/page.tsx` | page/app file | @/components/system-state-page |
| `app/enquiries/page.tsx` | page/app file | @/app/actions/account, @/components/action-form, @/components/page-shell, @/lib/server/db, @/lib/server/session |
| `app/error.tsx` | page/app file |  |
| `app/favourites/page.tsx` | page/app file | @/app/actions/account, @/components/action-form, @/components/page-shell, @/lib/server/db, @/lib/server/session |
| `app/forgot-password/page.tsx` | page/app file | @/components/auth-form, @/components/auth-ui, @/lib/auth |
| `app/global-error.tsx` | page/app file |  |
| `app/globals.css` | page/app file |  |
| `app/grievance/page.tsx` | page/app file | @/components/legal/policy-page |
| `app/guides/[slug]/page.tsx` | page/app file | @/lib/guides |
| `app/guides/page.tsx` | page/app file | @/lib/guides |
| `app/help/page.tsx` | page/app file | @/lib/content |
| `app/how-it-works/page.tsx` | page/app file |  |
| `app/layout.tsx` | page/app file | @/components/site-chrome, @/lib/server/env, @/lib/server/session |
| `app/listing-unavailable/page.tsx` | page/app file | @/components/system-state-page |
| `app/listing/[slug]/page.tsx` | page/app file | @/app/actions/account, @/components/action-form, @/components/listing-card, @/components/listing-contact, @/lib/auth, @/lib/server/db, @/lib/server/env, @/lib/server/listings, @/lib/server/session |
| `app/locations/[city]/[category]/page.tsx` | page/app file | @/components/search-results, @/lib/locations, @/lib/marketplace, @/lib/search-params, @/lib/server/listings |
| `app/locations/[city]/page.tsx` | page/app file | @/components/search-results, @/components/site, @/lib/locations, @/lib/marketplace, @/lib/search-params, @/lib/server/listings |
| `app/login/page.tsx` | page/app file | @/components/auth-form, @/components/auth-ui, @/lib/auth |
| `app/maintenance/page.tsx` | page/app file | @/components/system-state-page |
| `app/media/[id]/route.ts` | page/app file | @/lib/server/db, @/lib/server/env, @/lib/server/log, @/lib/server/session, @/lib/supabase/server, @/lib/validation |
| `app/my-listings/[id]/edit/page.tsx` | page/app file | @/app/actions/account, @/components/action-form, @/components/listing-card, @/components/listing-form, @/components/page-shell, @/components/photo-manager, @/lib/listing-actions, @/lib/server/listings, @/lib/server/session, @/lib/validation |
| `app/my-listings/page.tsx` | page/app file | @/app/actions/account, @/components/action-form, @/components/listing-card, @/components/page-shell, @/lib/listing-actions, @/lib/server/db, @/lib/server/listings, @/lib/server/session |
| `app/not-found.tsx` | page/app file |  |
| `app/page.tsx` | page/app file | @/components/recent-listings, @/components/site |
| `app/post-ad/page.tsx` | page/app file | @/components/listing-form, @/components/page-shell, @/lib/server/listings, @/lib/server/session |
| `app/pricing/page.tsx` | page/app file | @/lib/marketplace |
| `app/privacy/page.tsx` | page/app file | @/components/legal/policy-page |
| `app/profile/page.tsx` | page/app file | @/app/actions/account, @/components/action-form, @/components/page-shell, @/lib/locations, @/lib/server/db, @/lib/server/session |
| `app/prohibited-items/page.tsx` | page/app file | @/components/legal/policy-page |
| `app/rate-limited/page.tsx` | page/app file | @/components/system-state-page |
| `app/refund-policy/page.tsx` | page/app file | @/components/legal/policy-page |
| `app/register/page.tsx` | page/app file | @/components/auth-form, @/components/auth-ui, @/lib/auth |
| `app/reset-password/page.tsx` | page/app file | @/components/auth-form, @/components/auth-ui |
| `app/robots.ts` | page/app file | @/lib/server/env |
| `app/safety-tips/page.tsx` | page/app file |  |
| `app/saved/page.tsx` | page/app file |  |
| `app/search/page.tsx` | page/app file | @/components/listing-filters, @/components/search-results, @/components/site, @/lib/search-params |
| `app/seller/[username]/page.tsx` | page/app file | @/components/listing-card, @/components/page-shell, @/lib/server/db, @/lib/server/env, @/lib/server/listings |
| `app/session-expired/page.tsx` | page/app file | @/components/system-state-page |
| `app/settings/page.tsx` | page/app file | @/app/actions/account, @/app/actions/auth, @/components/action-form, @/components/page-shell, @/lib/server/session |
| `app/sitemap.ts` | page/app file | @/lib/guides, @/lib/locations, @/lib/marketplace, @/lib/server/db, @/lib/server/env, @/lib/server/listings, @/lib/server/log |
| `app/subscription/page.tsx` | page/app file | @/components/page-shell, @/lib/marketplace, @/lib/server/db, @/lib/server/session |
| `app/terms/page.tsx` | page/app file | @/components/legal/policy-page |
| `app/unauthorized/page.tsx` | page/app file | @/components/system-state-page |
| `app/verify-email/page.tsx` | page/app file | @/components/auth-ui, @/components/resend-form |
| `components/action-form.tsx` | UI component |  |
| `components/admin/admin-shell.tsx` | UI component | @/lib/admin-contracts, @/lib/admin-pages |
| `components/admin/staff-page.tsx` | UI component | ./admin-shell, @/app/actions/admin, @/components/action-form, @/lib/admin-contracts, @/lib/admin-pages, @/lib/policies, @/lib/server/db, @/lib/server/env, @/lib/server/session, @/lib/supabase/server, @/lib/validation |
| `components/auth-form.tsx` | UI component | ./action-form, @/app/actions/auth |
| `components/auth-ui.tsx` | UI component | @/components/site |
| `components/contact-form.tsx` | UI component |  |
| `components/legal/policy-page.tsx` | UI component | @/lib/policies, @/lib/server/env |
| `components/listing-card.tsx` | UI component | @/lib/billing/money, @/lib/server/listings |
| `components/listing-contact.tsx` | UI component | @/app/actions/account |
| `components/listing-filters.tsx` | UI component | @/lib/marketplace |
| `components/listing-form.tsx` | UI component | ./action-form, @/app/actions/account, @/lib/locations, @/lib/marketplace |
| `components/mobile-menu.tsx` | UI component |  |
| `components/page-shell.tsx` | UI component |  |
| `components/photo-manager.tsx` | UI component | ./action-form, @/app/actions/account |
| `components/recent-listings.tsx` | UI component | ./listing-card, ./site, @/lib/server/env, @/lib/server/listings, @/lib/server/log |
| `components/resend-form.tsx` | UI component | ./action-form, @/app/actions/auth |
| `components/search-results.tsx` | UI component | ./listing-card, @/lib/search-params, @/lib/server/env, @/lib/server/listings, @/lib/server/log |
| `components/site-chrome.tsx` | UI component | @/components/site |
| `components/site.tsx` | UI component | @/components/mobile-menu, @/lib/auth, @/lib/marketplace |
| `components/system-state-page.tsx` | UI component |  |
| `docs/design/DESIGN_RESEARCH_INDEX.md` | documentation |  |
| `docs/design/LEGAL_PUBLICATION_BLOCKERS.md` | documentation |  |
| `docs/design/ORINDAL_DESIGN_SKILL_SOURCE.md` | documentation |  |
| `docs/design/ORINDLE_DESIGN_SYSTEM.md` | documentation |  |
| `docs/design/PAGE_DESIGN_MANIFEST.md` | documentation |  |
| `docs/design/PAGE_DESIGN_TEMPLATE.md` | documentation |  |
| `docs/design/PROMPT_6_ADMIN_HANDOFF.md` | documentation |  |
| `docs/design/PROMPT_6_DASHBOARD_HANDOFF.md` | documentation |  |
| `docs/design/PROMPT_6_LEGAL_SYSTEM_HANDOFF.md` | documentation |  |
| `docs/design/SELLER_DASHBOARD_RETIREMENT_PLAN.md` | documentation |  |
| `docs/design/STAGE_6_ARCHITECTURE_AND_API.md` | documentation |  |
| `docs/design/STAGE_6_DEPLOYMENT_AND_LAUNCH_GATES.md` | documentation |  |
| `docs/design/STAGE_6_RESEARCH_AND_DECISIONS.md` | documentation |  |
| `docs/design/components/COMPONENT_CATALOG.md` | documentation |  |
| `docs/design/pages/ABOUT_DESIGN.md` | documentation |  |
| `docs/design/pages/ADMIN_AUDIT_LOGS_DESIGN.md` | documentation |  |
| `docs/design/pages/ADMIN_CATEGORIES_DESIGN.md` | documentation |  |
| `docs/design/pages/ADMIN_CONTACT_MESSAGES_DESIGN.md` | documentation |  |
| `docs/design/pages/ADMIN_CONTENT_DESIGN.md` | documentation |  |
| `docs/design/pages/ADMIN_FEATURED_DESIGN.md` | documentation |  |
| `docs/design/pages/ADMIN_LISTINGS_DESIGN.md` | documentation |  |
| `docs/design/pages/ADMIN_LISTING_DETAIL_DESIGN.md` | documentation |  |
| `docs/design/pages/ADMIN_OVERVIEW_DESIGN.md` | documentation |  |
| `docs/design/pages/ADMIN_PAYMENTS_DESIGN.md` | documentation |  |
| `docs/design/pages/ADMIN_PENDING_LISTINGS_DESIGN.md` | documentation |  |
| `docs/design/pages/ADMIN_REMOVED_LISTINGS_DESIGN.md` | documentation |  |
| `docs/design/pages/ADMIN_REPORTED_LISTINGS_DESIGN.md` | documentation |  |
| `docs/design/pages/ADMIN_REPORTS_DESIGN.md` | documentation |  |
| `docs/design/pages/ADMIN_SEO_PAGES_DESIGN.md` | documentation |  |
| `docs/design/pages/ADMIN_SETTINGS_DESIGN.md` | documentation |  |
| `docs/design/pages/ADMIN_SHELL_DESIGN.md` | documentation |  |
| `docs/design/pages/ADMIN_SUBSCRIPTIONS_DESIGN.md` | documentation |  |
| `docs/design/pages/ADMIN_SUPPORT_DESIGN.md` | documentation |  |
| `docs/design/pages/ADMIN_SYSTEM_HEALTH_DESIGN.md` | documentation |  |
| `docs/design/pages/ADMIN_USERS_DESIGN.md` | documentation |  |
| `docs/design/pages/ADMIN_USER_DETAIL_DESIGN.md` | documentation |  |
| `docs/design/pages/AUTH_CALLBACK_DESIGN.md` | documentation |  |
| `docs/design/pages/AUTH_ERROR_DESIGN.md` | documentation |  |
| `docs/design/pages/CATEGORIES_INDEX_DESIGN.md` | documentation |  |
| `docs/design/pages/CATEGORY_DETAIL_DESIGN.md` | documentation |  |
| `docs/design/pages/CHECKOUT_FAILED_DESIGN.md` | documentation |  |
| `docs/design/pages/CHECKOUT_PENDING_DESIGN.md` | documentation |  |
| `docs/design/pages/CHECKOUT_SUCCESS_DESIGN.md` | documentation |  |
| `docs/design/pages/CITY_CATEGORY_LANDING_DESIGN.md` | documentation |  |
| `docs/design/pages/CITY_LANDING_DESIGN.md` | documentation |  |
| `docs/design/pages/COMMUNITY_GUIDELINES_DESIGN.md` | documentation |  |
| `docs/design/pages/CONTACT_DESIGN.md` | documentation |  |
| `docs/design/pages/COOKIES_DESIGN.md` | documentation |  |
| `docs/design/pages/DASHBOARD_ANALYTICS_DESIGN.md` | documentation |  |
| `docs/design/pages/DASHBOARD_BILLING_DESIGN.md` | documentation |  |
| `docs/design/pages/DASHBOARD_DEACTIVATION_STATE_DESIGN.md` | documentation |  |
| `docs/design/pages/DASHBOARD_ENQUIRIES_DESIGN.md` | documentation |  |
| `docs/design/pages/DASHBOARD_FAVOURITES_DESIGN.md` | documentation |  |
| `docs/design/pages/DASHBOARD_LISTINGS_DESIGN.md` | documentation |  |
| `docs/design/pages/DASHBOARD_LISTING_EDIT_DESIGN.md` | documentation |  |
| `docs/design/pages/DASHBOARD_LISTING_NEW_DESIGN.md` | documentation |  |
| `docs/design/pages/DASHBOARD_NOTIFICATIONS_DESIGN.md` | documentation |  |
| `docs/design/pages/DASHBOARD_OVERVIEW_DESIGN.md` | documentation |  |
| `docs/design/pages/DASHBOARD_PROFILE_DESIGN.md` | documentation |  |
| `docs/design/pages/DASHBOARD_SETTINGS_DESIGN.md` | documentation |  |
| `docs/design/pages/DASHBOARD_SHELL_DESIGN.md` | documentation |  |
| `docs/design/pages/DASHBOARD_SUBSCRIPTION_DESIGN.md` | documentation |  |
| `docs/design/pages/DASHBOARD_SUPPORT_DESIGN.md` | documentation |  |
| `docs/design/pages/EMAIL_EXPIRED_DESIGN.md` | documentation |  |
| `docs/design/pages/EMAIL_FAILED_DESIGN.md` | documentation |  |
| `docs/design/pages/EMAIL_SENT_DESIGN.md` | documentation |  |
| `docs/design/pages/EMAIL_VERIFIED_DESIGN.md` | documentation |  |
| `docs/design/pages/FORGOT_PASSWORD_DESIGN.md` | documentation |  |
| `docs/design/pages/GLOBAL_ERROR_DESIGN.md` | documentation |  |
| `docs/design/pages/GRIEVANCE_DESIGN.md` | documentation |  |
| `docs/design/pages/GUIDES_INDEX_DESIGN.md` | documentation |  |
| `docs/design/pages/GUIDE_DETAIL_DESIGN.md` | documentation |  |
| `docs/design/pages/HELP_DESIGN.md` | documentation |  |
| `docs/design/pages/HOME_DESIGN.md` | documentation |  |
| `docs/design/pages/HOW_IT_WORKS_DESIGN.md` | documentation |  |
| `docs/design/pages/LISTING_DETAIL_DESIGN.md` | documentation |  |
| `docs/design/pages/LISTING_UNAVAILABLE_DESIGN.md` | documentation |  |
| `docs/design/pages/LOGIN_DESIGN.md` | documentation |  |
| `docs/design/pages/MAINTENANCE_DESIGN.md` | documentation |  |
| `docs/design/pages/NOT_FOUND_DESIGN.md` | documentation |  |
| `docs/design/pages/PRICING_DESIGN.md` | documentation |  |
| `docs/design/pages/PRIVACY_DESIGN.md` | documentation |  |
| `docs/design/pages/PROHIBITED_ITEMS_DESIGN.md` | documentation |  |
| `docs/design/pages/RATE_LIMITED_DESIGN.md` | documentation |  |
| `docs/design/pages/REFUND_POLICY_DESIGN.md` | documentation |  |
| `docs/design/pages/REGISTER_DESIGN.md` | documentation |  |
| `docs/design/pages/RESET_PASSWORD_DESIGN.md` | documentation |  |
| `docs/design/pages/SAFETY_TIPS_DESIGN.md` | documentation |  |
| `docs/design/pages/SAVED_LISTINGS_DESIGN.md` | documentation |  |
| `docs/design/pages/SEARCH_DESIGN.md` | documentation |  |
| `docs/design/pages/SELLER_ACCOUNT_PROFILE_DESIGN.md` | documentation |  |
| `docs/design/pages/SELLER_ANALYTICS_DESIGN.md` | documentation |  |
| `docs/design/pages/SELLER_BILLING_DESIGN.md` | documentation |  |
| `docs/design/pages/SELLER_EDIT_LISTING_DESIGN.md` | documentation |  |
| `docs/design/pages/SELLER_ENQUIRIES_DESIGN.md` | documentation |  |
| `docs/design/pages/SELLER_FAVOURITES_DESIGN.md` | documentation |  |
| `docs/design/pages/SELLER_HEADER_DESIGN.md` | documentation |  |
| `docs/design/pages/SELLER_MY_LISTINGS_DESIGN.md` | documentation |  |
| `docs/design/pages/SELLER_POST_AD_DESIGN.md` | documentation |  |
| `docs/design/pages/SELLER_PROFILE_DESIGN.md` | documentation |  |
| `docs/design/pages/SELLER_SETTINGS_DESIGN.md` | documentation |  |
| `docs/design/pages/SELLER_SUBSCRIPTION_DESIGN.md` | documentation |  |
| `docs/design/pages/SESSION_EXPIRED_DESIGN.md` | documentation |  |
| `docs/design/pages/SESSION_STATE_DESIGN.md` | documentation |  |
| `docs/design/pages/TERMS_DESIGN.md` | documentation |  |
| `docs/design/pages/UNAUTHORIZED_DESIGN.md` | documentation |  |
| `docs/design/pages/VERIFY_EMAIL_DESIGN.md` | documentation |  |
| `docs/repair/BASELINE_AUDIT.md` | documentation |  |
| `docs/repair/REPAIR_PLAN.md` | documentation |  |
| `docs/repair/RESEARCH_REGISTER.md` | documentation |  |
| `eslint.config.mjs` | root config/doc |  |
| `lib/admin-contracts.ts` | library |  |
| `lib/admin-pages.ts` | library | @/lib/admin-contracts |
| `lib/auth.ts` | library |  |
| `lib/billing/money.ts` | library |  |
| `lib/billing/provider.ts` | library | ./money |
| `lib/content.ts` | library |  |
| `lib/errors.ts` | library |  |
| `lib/guides.ts` | library |  |
| `lib/listing-actions.ts` | library |  |
| `lib/locations.ts` | library |  |
| `lib/marketplace.ts` | library |  |
| `lib/policies.ts` | library |  |
| `lib/route-migrations.ts` | library |  |
| `lib/search-params.ts` | library | ./locations |
| `lib/server/db.ts` | server-only library | ./env |
| `lib/server/email.ts` | server-only library | ./db, ./env, ./log |
| `lib/server/env.ts` | server-only library |  |
| `lib/server/images.ts` | server-only library |  |
| `lib/server/listings.ts` | server-only library | ./db, ./env, ./log, @/lib/search-params |
| `lib/server/log.ts` | server-only library |  |
| `lib/server/request.ts` | server-only library | ./db, ./env |
| `lib/server/session.ts` | server-only library | ./db, ./env, ./log, @/lib/auth, @/lib/supabase/server |
| `lib/supabase/server.ts` | library | @/lib/server/env |
| `lib/validation.ts` | library | ./billing/money, ./locations |
| `middleware.ts` | root config/doc | @/lib/auth |
| `next-env.d.ts` | root config/doc |  |
| `next.config.ts` | root config/doc | ./lib/route-migrations |
| `package-lock.json` | root config/doc |  |
| `package.json` | root config/doc |  |
| `postcss.config.mjs` | root config/doc |  |
| `supabase/migrations/20261222000001_schema.sql` | database |  |
| `supabase/migrations/20261222000002_functions.sql` | database |  |
| `supabase/migrations/20261222000003_staff_rls.sql` | database |  |
| `supabase/migrations/20261222000004_storage.sql` | database |  |
| `supabase/scripts/grant-staff.sql` | database |  |
| `tests/billing-money.test.ts` | test | ../lib/billing/money, ../lib/billing/provider |
| `tests/db/security.test.ts` | test | ../support/pg.mjs |
| `tests/e2e/journeys.test.ts` | test | ../support/browser.mjs, ../support/stack.mjs |
| `tests/policies.test.ts` | test | ../lib/guides, ../lib/marketplace, ../lib/policies |
| `tests/route-migrations.test.ts` | test | ../lib/auth, ../lib/route-migrations |
| `tests/seller-migration.test.ts` | test | ../lib/marketplace |
| `tests/support/browser.d.mts` | test |  |
| `tests/support/browser.mjs` | test |  |
| `tests/support/fake-services.mjs` | test |  |
| `tests/support/pg.d.mts` | test |  |
| `tests/support/pg.mjs` | test |  |
| `tests/support/stack.d.mts` | test |  |
| `tests/support/stack.mjs` | test | ./fake-services.mjs, ./pg.mjs |
| `tests/support/supabase-bootstrap.sql` | test |  |
| `tsconfig.json` | root config/doc |  |
