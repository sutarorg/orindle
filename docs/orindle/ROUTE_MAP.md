# Orindle — Route Map

All routes live in one Next.js App Router tree under `src/app/(public)`, with a public route-group layout applying the shared shell
(header, central panel, ad rails, footer). Admin has a separate shell.
Updated 2026-12-09: public routes, admin workspace, advertiser workspace and API routes.

| Route | File | Rendering | Notes |
| --- | --- | --- | --- |
| `/` | `src/app/(public)/page.tsx` | Static | Homepage: hero, trending, latest, internal sidebar |
| `/news` | `src/app/(public)/news/page.tsx` | Static + `searchParams` in Suspense | Chronological feed, category filters (`?category=`) |
| `/articles/[slug]` | `src/app/(public)/articles/[slug]/page.tsx` | Request-time (`prerender = false`) | Article template; unknown slug → **real HTTP 404** via `src/proxy.ts` slug validation + branded not-found; populated state QA via test fixtures |
| `/category/[slug]` | `src/app/(public)/category/[slug]/page.tsx` | Request-time (`prerender = false`) | 5 launch categories (see below); unknown slug → real 404 |
| `/topics/[slug]` | `src/app/(public)/topics/[slug]/page.tsx` | Request-time (`prerender = false`) | Topic hubs (cluster pages); unknown slug → real 404 |
| `/search` | `src/app/(public)/search/page.tsx` | Dynamic (`?q=` in Suspense), `robots: noindex` | Full search UI + states |
| `/about` | `src/app/(public)/about/page.tsx` | Static | Editorial identity page |
| `/contact` | `src/app/(public)/contact/page.tsx` | Static + client form | Posts to `/api/contact`; row stored in `contact_submissions`; `mailto:` fallback |
| `/advertise` | `src/app/(public)/advertise/page.tsx` | Static | $99/mo, 20-cap offer, specs, FAQ |
| `/editorial-policy` | `src/app/(public)/editorial-policy/page.tsx` | Static | Full policy + TOC |
| `/fact-checking` | `src/app/(public)/fact-checking/page.tsx` | Static | Methodology |
| `/corrections` | `src/app/(public)/corrections/page.tsx` | Static | Correction process |
| `/privacy` | `src/app/(public)/privacy/page.tsx` | Static | Full structure; content contract noted for launch review |
| `/terms` | `src/app/(public)/terms/page.tsx` | Static | No invented company/jurisdiction particulars |
| `/cookies` | `src/app/(public)/cookies/page.tsx` | Static | Matches actual storage behavior |
| `/advertising-disclosure` | `src/app/(public)/advertising-disclosure/page.tsx` | Static | Ad labeling + model disclosure |
| `/login` | `src/app/(public)/login/page.tsx` | Static + client form | Advertiser sign-in (`?next=` honoured by the guards) |
| `/signup` | `src/app/(public)/signup/page.tsx` | Static + client form | Advertiser sign-up (never grants admin) |
| `/forgot-password` | `src/app/(public)/forgot-password/page.tsx` | Static + client form | Password reset |
| `not-found` | `src/app/not-found.tsx` | — | Branded 404 (also served for rewritten unknown slugs) |
| `error` | `src/app/error.tsx` | — | Branded error boundary with retry |
| `loading` | `src/app/loading.tsx` | — | Shell + skeleton for dynamic routes |
| **proxy** | `src/proxy.ts` | Next.js proxy | (1) refreshes the Supabase session cookie on every request; (2) validates `/category|topics/:slug` before render, and rewrites unknown slugs to an unmatched path so the response is a genuine HTTP 404 (works around Next #98518). Article slugs are resolved by the page. |
| `/sitemap.xml` | `src/app/sitemap.ts` | Static | Canonical public routes; articles when published |
| `/robots.txt` | `src/app/robots.ts` | Static | Allows public content; disallows `/api/` |
| `/rss.xml` | `src/app/rss.xml/route.ts` | Route Handler | Feed of published articles (empty channel until the database is configured) |
| `/icon.png` | `src/app/icon.png` | Static | Transparent favicon derived from the owner-supplied Orindle mark |
| `/opengraph-image` | `src/app/opengraph-image.tsx` | ImageResponse | Default social card |
| `/auth/callback` | `src/app/(public)/auth/callback/page.tsx` | Static | Post-auth landing |
| `POST /auth/signout` | `src/app/(public)/auth/signout/route.ts` | Route Handler | Clears the Supabase session |
| `POST /api/contact` | `src/app/api/contact/route.ts` | Dynamic | Validated, rate-limited, stored in Supabase |
| `GET /api/ads/serve` | `src/app/api/ads/serve/route.ts` | Dynamic | Eligible creative for one placement, or `{creative:null}` |
| `POST /api/ads/event` | `src/app/api/ads/event/route.ts` | Dynamic | Idempotent viewable/skip beacon |
| `GET /api/ads/click` | `src/app/api/ads/click/route.ts` | Dynamic | Records click, redirects to the stored approved URL |
| `GET/POST /api/admin/editorial/master-prompt` | `src/app/api/admin/editorial/master-prompt/route.ts` | Dynamic, admin-only | Compose / save a version of the Master Prompt |
| `POST /api/admin/editorial/import` | `src/app/api/admin/editorial/import/route.ts` | Dynamic, admin-only | Atomic ten-article batch import (drafts) |
| `/admin/login` | `src/app/admin/login/page.tsx` | Request-time (`connection()`) | Administrator email/password sign-in; `noindex`; `?next=` sanitised to an `/admin` path |
| `/admin` + 7 sections | `src/app/admin/(workspace)/**` | Request-time render (`connection()`), proxy gate + layout guard | Overview, Articles, AI Publishing Studio, Advertising, Analytics, SEO, Earnings, Settings |
| `/advertiser` + 5 sections | `src/app/advertiser/**` | Static shells, request-time guard | Overview, Business Profile, My Advertisement, Performance, Billing, Account |

## Launch categories (`/category/[slug]`)

| Slug | Display name |
| --- | --- |
| `ai-technology` | AI & Technology |
| `software-productivity` | Software & Productivity |
| `entrepreneurship` | Entrepreneurship & Making Money |
| `marketing-ecommerce` | Marketing & E-commerce |
| `future-of-work` | Future of Work & Digital Economy |

## Topic hubs (`/topics/[slug]`) — Stage 1

`generative-ai-workflows`, `small-business-automation`, `freelance-tech-careers`,
`ecommerce-operations`. Each has unique intro copy; supporting-article lists render honest
empty/truthful states until Supabase supplies content.

## Intentionally absent (by decision)

- Author profile routes (single byline: Orindle Editorial Team).
- Comments (no moderation system at launch).
- Newsletter signup form (no subscription service wired — never ship a dead form).
- Social icons (no confirmed real destinations yet).
- `/trending` page (no data-backed trending exists yet; homepage "Trending Now" links to
  `/news` and explains the state honestly).
- Admin (`/admin/*`) and advertiser dashboard (`/dashboard/*`) → Stages 2–3.

## Stage 2 admin workspace

Eight routes: `/admin`, `/admin/articles`, `/admin/ai-studio`, `/admin/advertising`, `/admin/analytics`, `/admin/seo`, `/admin/earnings`, `/admin/settings`. Each is its own page file under `src/app/admin/<section>/page.tsx`; there is no catch-all segment (a `[section]` segment broke metadata prerendering under Cache Components, see REPAIR_AUDIT). Protection lives in `src/app/admin/(workspace)/layout.tsx` — a route group, so `/admin/login` sits outside it and stays reachable. The layout verifies a Supabase session plus the `admin` role from `public.user_roles`; signed-out → `/admin/login?next=…`; non-admin → 403 page; unconfigured → setup screen with no data. The sign-in page posts to the server action `signIn` (`src/lib/server/auth-actions.ts`), which rate-limits per IP and per email, verifies the password with Supabase Auth, requires the admin role, and signs out any non-admin it authenticated. `?next=` is passed through `safeAdminRedirect` (`src/lib/server/redirects.ts`), which only allows same-origin `/admin/...` paths.

Two separate things keep this correct in production:

1. **No build-time baking.** The workspace layout awaits `connection()`, so `/admin/**` and `/advertiser/**` are rendered per request. Without it Next.js prerendered the layout's setup branch into static HTML, and a deployment whose variables were added after that build kept showing "not configured" forever. They now appear as `◐` in the build output, never `○`.
2. **A proxy gate.** `src/proxy.ts` redirects a request that carries no Supabase session cookie with a real `307` to `/admin/login?next=…` (or `/login?next=…`), before any HTML is streamed. The layout still verifies the token and the admin role — the gate is a fast path, not the authorisation. Data comes from `src/lib/admin/data.ts`.

## Stage 3 advertiser workspace

Six routes: `/advertiser`, `/advertiser/profile`, `/advertiser/creatives`, `/advertiser/reports`, `/advertiser/billing`, `/advertiser/account`. `src/app/advertiser/layout.tsx` requires a verified Supabase session (signed-out → `/login?next=…`; unconfigured → a closed page with real links to `/advertise` and `/contact`). Every query is scoped to the session user's own `advertiser_profiles` row. Data: `src/lib/advertiser/data.ts`. Mutations: `src/lib/advertiser/actions.ts` (profile upsert, creative upload with server-side byte validation). Checkout/portal stay closed until Dodo credentials exist.
