# Orindle — Route Map (Stage 1: public website)

All routes live in one Next.js App Router tree under `src/app/(public)`, with a public route-group layout applying the shared shell
(header, central panel, ad rails, footer). Admin has a separate shell.
Owner: Stage 1 unless noted. Stages 2–3 add dashboards **without removing/renaming** these.

| Route | File | Rendering | Notes |
| --- | --- | --- | --- |
| `/` | `src/app/(public)/page.tsx` | Static | Homepage: hero, trending, latest, internal sidebar |
| `/news` | `src/app/(public)/news/page.tsx` | Static + `searchParams` in Suspense | Chronological feed, category filters (`?category=`) |
| `/articles/[slug]` | `src/app/(public)/articles/[slug]/page.tsx` | Request-time (`prerender = false`) | Article template; unknown slug → **real HTTP 404** via `src/proxy.ts` slug validation + branded not-found; populated state QA via test fixtures |
| `/category/[slug]` | `src/app/(public)/category/[slug]/page.tsx` | Request-time (`prerender = false`) | 5 launch categories (see below); unknown slug → real 404 |
| `/topics/[slug]` | `src/app/(public)/topics/[slug]/page.tsx` | Request-time (`prerender = false`) | Topic hubs (cluster pages); unknown slug → real 404 |
| `/search` | `src/app/(public)/search/page.tsx` | Dynamic (`?q=` in Suspense), `robots: noindex` | Full search UI + states |
| `/about` | `src/app/(public)/about/page.tsx` | Static | Editorial identity page |
| `/contact` | `src/app/(public)/contact/page.tsx` | Static + client form | Form UI; Stage 4 Gmail API delivery |
| `/advertise` | `src/app/(public)/advertise/page.tsx` | Static | $99/mo, 20-cap offer, specs, FAQ |
| `/editorial-policy` | `src/app/(public)/editorial-policy/page.tsx` | Static | Full policy + TOC |
| `/fact-checking` | `src/app/(public)/fact-checking/page.tsx` | Static | Methodology |
| `/corrections` | `src/app/(public)/corrections/page.tsx` | Static | Correction process |
| `/privacy` | `src/app/(public)/privacy/page.tsx` | Static | Full structure; content contract noted for launch review |
| `/terms` | `src/app/(public)/terms/page.tsx` | Static | No invented company/jurisdiction particulars |
| `/cookies` | `src/app/(public)/cookies/page.tsx` | Static | Matches actual storage behavior |
| `/advertising-disclosure` | `src/app/(public)/advertising-disclosure/page.tsx` | Static | Ad labeling + model disclosure |
| `/login` | `src/app/(public)/login/page.tsx` | Static + client form | Advertiser auth UI; Stage 4 Supabase Auth |
| `/signup` | `src/app/(public)/signup/page.tsx` | Static + client form | Advertiser signup UI; Stage 4 |
| `/forgot-password` | `src/app/(public)/forgot-password/page.tsx` | Static + client form | Password reset UI; Stage 4 |
| `not-found` | `src/app/not-found.tsx` | — | Branded 404 (also served for rewritten unknown slugs) |
| `error` | `src/app/error.tsx` | — | Branded error boundary with retry |
| `loading` | `src/app/loading.tsx` | — | Shell + skeleton for dynamic routes |
| **proxy** | `src/proxy.ts` | Next.js proxy | Validates `/articles|category|topics/:slug` before render; unknown slug → rewrite to unmatched path → genuine HTTP 404 (works around Next #98518: `notFound()` inside a cached-components shell commits 200). Stage 4 swaps the article branch for a real published-slug lookup. |
| `/sitemap.xml` | `src/app/sitemap.ts` | Static | Canonical public routes; articles when published |
| `/robots.txt` | `src/app/robots.ts` | Static | Allows public content; disallows `/api/` |
| `/rss.xml` | `src/app/rss.xml/route.ts` | Route Handler | Feed of published articles (empty channel until Stage 4) |
| `/icon.png` | `src/app/icon.png` | Static | Transparent favicon derived from the owner-supplied Orindle mark |
| `/opengraph-image` | `src/app/opengraph-image.tsx` | ImageResponse | Default social card |
| (internal API) `/api/*` | — | — | **Not in Stage 1.** Added by Stage 4 (contact, auth, ads) |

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
empty states until Stage 4 supplies content.

## Intentionally absent (by decision)

- Author profile routes (single byline: Orindle Editorial Team).
- Comments (no moderation system at launch).
- Newsletter signup form (no subscription service wired — never ship a dead form).
- Social icons (no confirmed real destinations yet).
- `/trending` page (no data-backed trending exists yet; homepage "Trending Now" links to
  `/news` and explains the state honestly).
- Admin (`/admin/*`) and advertiser dashboard (`/dashboard/*`) → Stages 2–3.

## Stage 2 admin workspace

Eight primary routes: `/admin`, `/admin/articles`, `/admin/ai-studio`, `/admin/advertising`, `/admin/analytics`, `/admin/seo`, `/admin/earnings`, `/admin/settings`. The shared route file is `src/app/admin/[section]/page.tsx`; unknown section renders not-found. Admin is currently publicly accessible, no real authentication or private data; Stage 4 must implement server-side authorization and RLS before deployment. `robots: noindex` is not access control.

## Stage 3 advertiser workspace

Five primary routes: `/advertiser`, `/advertiser/profile`, `/advertiser/creatives`, `/advertiser/reports`, `/advertiser/billing`. Supporting routes: `/advertiser/onboarding`, `/advertiser/session-expired` and `/auth/callback` (currently a truthful disconnected state; not an OAuth exchange). Shared `/login`, `/signup`, `/forgot-password` remain the existing public auth UI. Advertiser pages render through `src/app/advertiser` and use the separate advertiser workspace shell with no ad rails. All advertiser routes are **publicly accessible frontend-only**; no session checks, private data or backend are present. Stage 4 must protect routes and data, implement SSR auth and callback exchange, tenant-scoped authorization and RLS.
