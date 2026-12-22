# Seller dashboard retirement and unified marketplace UX — execution plan

**Branch:** `arena/14b0d6c9-orindle` (active; retained per workspace branch constraint). **Baseline inspected:** 2026-12-20. **Status:** seller frontend migration implemented; backend capability remains blocked.

## Evidence-based baseline

- `app/dashboard/**` consists of a 13-page frontend preview and layout; `components/dashboard-shell.tsx` and `app/dashboard/dashboard.css` are used only by those routes. No Supabase SDK/client, database migration/schema, listing/media/enquiry/favourite API, authenticated session, or provider integration exists in this checkout. `/api/contact` is the only API route and deliberately returns 503.
- `lib/auth.ts` only sanitizes a same-origin relative return path. `middleware.ts` sanitizes auth utility query parameters; it does not verify a session. `components/auth-form.tsx` validates locally and discloses no account action was made.
- `lib/marketplace.ts` has ten canonical category entries and image paths; all ten referenced local thumbnail files exist. There is no subcategory catalogue, condition enum, state/city canonical dataset, or listing data contract in the repository. `cities` is a short starter list and cannot be represented as nationwide coverage.
- `/admin/**`, `components/admin/**`, `app/admin/admin.css`, `lib/admin-*`, admin design specs and admin contracts are a separate unconnected staff preview. This task will not edit any of those files. Shared SiteChrome continues to suppress public header/footer for `/admin`.
- Before this task's edits, the active worktree already contained the footer-order fix in `app/layout.tsx`, `components/site-chrome.tsx`, and `app/globals.css`; these three pre-existing, relevant changes are preserved and included in the cumulative worktree, not reset or overwritten.
- No new branch is created: this session must remain on its active Arena branch.

## Baseline validation (before migration changes)

On the current worktree, including the pre-existing footer fix: `npm test` passed (4 tests); `npm run typecheck` passed; `npm run lint` passed; `npm run build` passed (73 routes); `npm audit` reported 0 vulnerabilities; `git diff --check` passed. No browser/Playwright executable is available in the earlier environment check. No backend or staging evidence exists.

## Route and dependency map

| Current seller route | Current implementation dependency | Migration |
|---|---|---|
| `/dashboard` and all children | `app/dashboard/layout.tsx`, `app/dashboard/dashboard.css`, `components/dashboard-shell.tsx`; individual page files | Redirect to the new canonical URL (or `/`); delete seller tree/shell after replacements and redirect config are in place. |
| `/dashboard/listings/new` | Same shell; local-only form with disabled save/upload | `/post-ad`; four local-only steps, explicit no-save/no-upload notice and disabled publish until real services exist. |
| `/dashboard/listings/[id]/edit` | Same shell; no lookup or owner auth | `/my-listings/[id]/edit`; no ID details rendered; access/service unavailable. |
| `/dashboard/listings/[id]` | No canonical detail/manage page exists | `/my-listings?listingId=:id`; ID is carried in the URL only and is not looked up or rendered by the unavailable page. Original query is retained. |
| `/dashboard/listings` | Same shell; unavailable list and local filters | `/my-listings`; honest unavailable account data state. |
| `/dashboard/favourites` | Same shell; no persistence; `/saved` is a signed-out public placeholder | `/favourites`; unavailable until auth/persistence. |
| `/dashboard/enquiries` | Same shell; no messaging service | `/enquiries`; unavailable until participant-safe messaging exists. |
| `/dashboard/profile` | Same shell; no profile source | `/profile`; unavailable until auth/profile source exists. |
| `/dashboard/subscription`, `/billing` | Same shell; no subscription ledger/payment provider | `/subscription`, `/billing`; terms may be shown, account status/checkout/history unavailable. |
| `/dashboard/analytics` | Same shell; no event source | `/analytics`; no fabricated counts, explicitly unavailable. |
| `/dashboard/settings` | Same shell; no settings/auth lifecycle | `/settings`; preferences/deactivation unavailable. |
| `/dashboard/notifications` | No notification service | `/settings` (no notifications subroute added). |
| `/dashboard/support` | No ticket service; `/help` works | `/help`; no fake case history. |
| Header | `components/site.tsx` `Header`; rendered by `components/site-chrome.tsx`; auth state has no provider | Public/signed-out navigation with search, Login and Post an Ad; no standalone Register header link. Post an Ad links to `/register?next=/post-ad`. Do not claim a signed-in state until server-verified auth exists. |
| Auth return path | `lib/auth.ts`; login/register pages already read and sanitize `next`; form has no network mutation | Link Post an Ad through `/register?next=/post-ad`; registration/login cross-link already preserves safe path. No post-auth completion can be claimed. |
| Public metadata | `app/sitemap.ts`, per-page metadata | Keep private account/wizard pages noindex and out of sitemap; no dashboard canonical references. |
| Footer | `app/layout.tsx`, `components/site-chrome.tsx`, `app/globals.css` | Preserve existing header → main → footer ordering and admin/auth suppression. |

Source search found dashboard route links only in `app/dashboard/**`, `components/dashboard-shell.tsx`, checkout status pages and Stage 3 docs. Checkout informational pages will be updated to link `/billing`. The sitemap currently lists only public static routes and does not include dashboard URLs.

## Implemented migration

1. Added the canonical seller routes (`/post-ad`, `/my-listings`, `/my-listings/[id]/edit`, `/favourites`, `/enquiries`, `/profile`, `/subscription`, `/billing`, `/analytics`, `/settings`) with shared site chrome, no seller sidebar and no fabricated data. Account-service actions remain unavailable because no backend exists.
2. Implemented the four-step listing composer as local browser interaction with shared canonical category thumbnails, explicit unsaved/local preview states, and disabled publish. No upload, condition taxonomy, canonical location dataset or persistence is claimed.
3. Updated the shared public header to marketplace navigation/search/Login/Post an Ad with no separate Register link. The header Post an Ad CTA and home seller banner route through registration to the same safe post-ad return path. No authenticated avatar, seller shortcuts or logout are shown without a verified session.
4. Wired permanent redirects in Next.js for all named legacy seller routes plus a dashboard-only catch-all. Edit paths preserve `:id`; listing-detail redirects retain `:id` as `listingId` query data without loading or rendering it. Incoming query strings are preserved. `/admin` is outside the matcher.
5. Removed the seller dashboard route tree, shell and CSS. The 15 old seller dashboard specs are retained with retired/superseded banners. No admin route/component/style/contract/spec was edited.
6. Updated route inventory, design manifest/system/catalog, build status, README, memory and decisions; retained the public `/seller/[username]` design spec separately from the new private `/profile` account spec.
7. Added route/return-path and canonical taxonomy-asset tests. Final automated checks and route/admin smoke outcomes are recorded in `BUILD_STATUS.md` and `MEMORY.md`.

## Explicit non-goals/blockers

No new auth implementation, database schema, migrations, RLS, listing APIs, object storage, messaging, billing, analytics pipeline, or admin changes. The current codebase has none to preserve or reuse. No user-uploaded or sample listing data. Without approved backend config, two-user privacy, authenticated header, server draft, category-specific attributes, condition mapping, canonical Indian state/city, quota enforcement, upload verification and durable publish cannot be enabled. These limitations will remain visible in UI and final report.
