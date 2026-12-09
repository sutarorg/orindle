# Orindle — Research Log

Project: Orindle News (orindle.com)
Stage: 1 of 4 — public website frontend
Log maintained: 8 December 2026 (Asia/Calcutta) — planning baseline date for the build pack.

This log records documentation and environment research performed **before and during**
implementation, the exact decisions taken from it, and their dates. Every stage must append
its own entries; do not overwrite earlier entries.

## 1. Method

1. Inspect the workspace/repository before writing code.
2. Verify current package versions from the npm registry (not memory).
3. Read current official documentation for the frameworks and standards in use.
4. Record the decision taken from each source.
5. Re-verify at execution time in later stages — feature sets change.

## 2. Workspace inspection (8 Dec 2026)

- Workspace root `/home/user` was **empty** at session start: no pre-existing repository,
  code, or assets to preserve.
- Environment: Node.js v20.20.2, npm 10.8.2, git 2.47.3, 2 CPU, ~2 GB RAM, 20 GB disk.
- Scaffold created with `create-next-app@latest` (flags: TypeScript, Tailwind CSS, ESLint,
  App Router, `src/` dir, `@/*` import alias, npm).
- Sandbox quirk found: `/home/user/.config` exists as an unreadable root-owned **file**,
  which breaks `create-next-app`'s config store. Workaround: set
  `XDG_CONFIG_HOME=/home/user/.xdg-config` for all npm/npx tooling in this sandbox.
- Scaffolded into a temp dir and moved to the workspace root so that **one repository**
  contains app code + `docs/orindle/` for all four stages.
- Git: repository initialized locally at the workspace root (`main` branch). Arena's GitHub
  OAuth app is **not connected** for this session (connected apps: Google Drive only), so no
  remote/PR can be created from here — continuity is maintained through local commits, and
  the GitHub remote + PR flow is a documented Stage 4/launch prerequisite (see
  `LAUNCH_CHECKLIST` notes in the spec).

## 3. Arena documentation

### 3.1 "How to use coding in Agent Mode"
- URL: https://help.arena.ai/articles/1655691990-how-to-use-coding-in-agent-mode
- Checked: 8 Dec 2026 (live fetch).
- Verified facts: GitHub is connected through Arena's supported OAuth integration with
  per-repository scoping ("Manage repositories"); each session works on a sandbox **copy**
  of the repository; a diff panel shows changes; the agent can clone/commit/push/open PRs;
  **each chat session currently supports creating a single pull request**; a Checks window
  shows automated check status; previews are produced when the prompt asks for one.
- Decision: Stage 1 keeps full continuity in this one repository via local commits; the
  single-PR-per-session limit means Prompts 2–4 must run as new sessions that receive the
  merged state (same repo), exactly as the build pack prescribes. No GitHub PAT is used,
  stored, or requested anywhere in this build.

### 3.2 "How to use Agent Mode"
- URL: https://help.arena.ai/articles/5432423882-how-to-use-agent-mode
- Decision: re-checked at each stage start; tool set can change between stages.

## 4. Framework and library versions (npm registry, 8 Dec 2026)

| Package | Latest on registry | Used in scaffold | Decision |
| --- | --- | --- | --- |
| `next` | 16.5.1 | 16.5.1 | Use current stable. App Router, `cacheComponents: true`, Turbopack defaults kept. |
| `react` / `react-dom` | 19.3.1 | 19.3.1 | Server Components by default; Client Components only for real interactivity. |
| `tailwindcss` | 4.3.5 | 4.3.3 (+ `@tailwindcss/turbopack` 4.3.3) | Tailwind v4 CSS-first config (`@theme` in globals.css). Scaffold-pinned versions kept; patch drift is immaterial. |
| `typescript` | 7.0.2 exists | `^5` (scaffold) | Stay on the scaffold's TypeScript 5.x line for maximum Next 16 tooling compatibility; revisit in Stage 4. |
| `eslint` / `eslint-config-next` | — | 10 / 16.5.1 | Keep scaffold ESLint flat config. |
| `vitest`, `@playwright/test` | — | added in Stage 1 | Unit tests (vitest) + browser QA/interaction tests and screenshots (Playwright, Chromium). |
| Poppins font | via `next/font/google` | planned | Spec requires Poppins or a verified compatible circular sans; `next/font/google` self-hosts the downloaded font files at build time. Fallback if network-blocked: `@fontsource/poppins` (self-hosted npm package). System sans fallback chain always defined. |

## 5. Next.js documentation

### 5.1 Metadata and OG images
- URL: https://nextjs.org/docs/app/getting-started/metadata-and-og-images
- Checked: 8 Dec 2026 (live fetch, chunk 1 of 2).
- Verified: `metadata` object and `generateMetadata` are Server-Component-only; default
  charset/viewport tags are always emitted; file conventions exist for `sitemap`,
  `robots`, icons and `opengraph-image`; **streaming metadata is disabled for bots** that
  expect tags in `<head>` (good for SEO), and prerendered pages resolve metadata at build
  time; `React.cache` can dedupe a data request shared by page + metadata.
- Decision: per-route `metadata`/`generateMetadata` on all public routes;
  `src/app/sitemap.ts`, `src/app/robots.ts`, `src/app/icon.svg`; JSON-LD emitted from
  typed builders (Organization, WebSite, BreadcrumbList; Article/NewsArticle only when a
  real article record exists). `metadataBase = https://orindle.com`.

### 5.2 App Router and Route Handlers
- URLs: https://nextjs.org/docs/app , https://nextjs.org/docs/app/getting-started/route-handlers
- Decision: single App Router tree under `src/app`; route group `(public)` with one shared
  shell layout; `rss.xml/route.ts` as a Route Handler; `params`/`searchParams` are Promises
  in Next 16 and must be awaited; under `cacheComponents: true`, components that read
  `searchParams` are wrapped in `<Suspense>`.

## 6. Google Search Central & measurement

- SEO Starter Guide, Helpful Content, Generative AI content, Spam policies, Article
  structured data (developers.google.com/search/docs — links in the build pack).
- Web Vitals: https://web.dev/articles/vitals — targets p75 LCP ≤ 2.5 s, INP < 200 ms,
  CLS < 0.1.
- WCAG: https://www.w3.org/WAI/standards-guidelines/wcag/ — target 2.2 AA.
- Decisions applied in code: unique titles/descriptions, canonical URLs, crawlable `<a>` /
  `next/link` navigation, XML sitemap from canonical content only, RSS feed, `noindex` on
  search results, BreadcrumbList JSON-LD, descriptive alt text, no fake ratings/review
  schema, no keyword-stuffing or doorway structures, people-first editorial presentation.
  No ranking guarantees are stated anywhere on the site.
- **No claim of a universal sub-0.5 s load** is made anywhere; performance work targets
  measured Core Web Vitals at p75.

## 7. Backend-relevant docs (read now, implemented Stage 4)

| Topic | URL | Note |
| --- | --- | --- |
| Supabase SSR auth | https://supabase.com/docs/guides/auth/server-side/creating-a-client | Frontend must not embed Supabase keys; Stage 4 server-side clients. |
| Supabase RLS | https://supabase.com/docs/guides/database/postgres/row-level-security | Stage 4 schema. |
| Supabase Storage ACL | https://supabase.com/docs/guides/storage/security/access-control | Ad creatives/article media. |
| Dodo Payments docs | https://docs.dodopayments.com/ | $99/mo subscription, 20-member cap. |
| Dodo Next.js adapter | https://www.npmjs.com/package/@dodopayments/nextjs | Verify current version at Stage 4. |
| ~~Gmail API sending~~ | — | **Cancelled 2026-12-09.** Contact messages are stored in Supabase; the public page shows a `mailto:` link. |
| ~~GA4 / Search Console APIs~~ | — | **Cancelled 2026-12-09.** Admin analytics is Orindle first-party; SEO is an internal audit. |

## 8. Open items carried forward

1. GitHub repository + OAuth connection (not available this session) → Stage 4/launch.
2. TypeScript 5 vs 7 evaluation → Stage 4.
3. Dodo/Supabase exact current API versions → re-check before implementing payments.
4. Missing legal particulars (registered entity, jurisdiction) must be supplied by the
   owner before Terms/Privacy finalization — tracked in `01-public-frontend-spec.md`,
   surfaced in Stage 4 `DEPLOYMENT.md`. Never invented.

## 9. Stage 1 addendum (8 Dec 2026, later same session)

### 9.1 Next.js `notFound()` + cacheComponents → soft-404 (verified live)

- Problem observed: unknown `/articles|category|topics/:slug` rendered the branded
  not-found UI but returned **HTTP 200** (soft-404). Verified with `curl -w %{http_code}`.
- Researched: vercel/next.js issue
  [#98518 — notFound() returns 200 instead of 404 when cacheComponents is enabled](https://github.com/vercel/next.js/issues/98518)
  and discussion [#89254](https://github.com/vercel/next.js/discussions/89254).
  Confirmed in-page fixes do **not** work: `connection()`, `export const instant = false`,
  `export const prerender = false`, Suspense placement; `dynamic = "force-dynamic"` is a
  build error under cacheComponents.
- Decision implemented: `src/proxy.ts` (Next 16's replacement for `middleware.ts` —
  the build warns that `middleware` is deprecated) validates slugs **before** the
  response starts and rewrites unknown slugs to an unmatched path, which Next serves
  through `not-found.tsx` with a genuine 404 status. Verified: unknown → **404**
  (branded content present), known → 200, fixture articles only resolve on the
  fixture build. Stage 4 replaces the article branch with a real published-slug lookup.
- Also verified Next 16.5 accepts both `middleware` and `proxy` filenames
  (`MIDDLEWARE_FILENAME` and `PROXY_FILENAME` both exist in `next/dist/lib/constants`);
  we use `proxy` to stay warning-free.

### 9.2 Fixture QA architecture (final)

- Static shells prerender with whatever env the **build** saw, so a runtime env flag
  alone cannot flip layouts on a production server. Dev-server fixture mode caused
  memory pressure/browser instability in this sandbox.
- Final approach: a **second production build** with
  `ORINDLE_ENABLE_TEST_FIXTURES=1 ORINDLE_FIXTURE_BUILD=1`, writing to its own
  `distDir` (`.next-fixtures`, gitignored), served on `:3001`. The default build on
  `:3000` is the production artifact. Playwright manages both webServers.

## Stage 2 research — 8 December 2026

- [Arena coding workflow](https://help.arena.ai/articles/1655691990-how-to-use-coding-in-agent-mode): OAuth-scoped repo access, sandbox and one PR per chat. No GitHub connection was used.
- [Next.js Proxy](https://nextjs.org/docs/app/getting-started/proxy) and [backend security](https://nextjs.org/docs/app/guides/backend-for-frontend): Proxy is not a complete authorization system; verify credentials at data access and avoid caching private responses.
- [Supabase architecture and RLS](https://supabase.com/docs/guides/getting-started/the-supabase-way-to-build): authorization and grants must be enforced on database and storage, with privileged keys server-only. Real integration deferred to Stage 4.
- [W3C native modal dialog](https://www.w3.org/WAI/WCAG22/Techniques/html/H102): `showModal` provides focus containment, Escape and focus restoration.
- [React forms](https://react.dev/reference/react-dom/components/form): real async submissions should expose pending and error state; Stage 2 does not pretend persistence.
- npm registry checked: Next 16.5.1, React 19.3.1, Tailwind 4.3.5 latest; retain compatible installed Next/React and Tailwind 4.3.3 pending planned upgrade/testing rather than unrelated dependency churn.

## Stage 3 research — 8 December 2026

- [Next.js authentication](https://nextjs.org/docs/app/guides/authentication) and [data security](https://nextjs.org/docs/app/guides/data-security): verify sessions and authorization near data; proxy or client visibility alone is not a security boundary. Each server mutation needs its own check.
- [Supabase SSR](https://supabase.com/docs/guides/auth/server-side/creating-a-client): verify claims, refresh cookies appropriately and do not trust an unverified session object. [Storage access](https://supabase.com/docs/guides/storage/security/access-control) requires operation- and owner-scoped policies; service keys bypass RLS and remain server-only.
- [Dodo integration](https://docs.dodopayments.com/developer-resources/integration-guide), [subscriptions](https://docs.dodopayments.com/developer-resources/subscription-integration-guide), and [webhooks](https://docs.dodopayments.com/developer-resources/webhooks): server creates hosted sessions; signed webhooks and confirmed state, not browser return alone, drive entitlement. Payment is separate from creative approval.
- [WAI form notifications](https://www.w3.org/WAI/tutorials/forms/notifications/) and [modal dialogs](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/): associate instructions and errors with controls, keep focus in modal and return it on close.
- [Arena coding workflow](https://help.arena.ai/articles/1655691990-how-to-use-coding-in-agent-mode): OAuth-scoped GitHub and sandbox workflow; no GitHub connection used in this session.
- npm registry checked: Next 16.5.1, React 19.3.1, Tailwind 4.3.5, `@dodopayments/nextjs` 0.3.10. Installed Next/React already match; Tailwind remains 4.3.3 pending separate upgrade testing. No payment package is needed for frontend-only contracts.

## Stage 4 preliminary research — accessed 8 December 2026

These are investigation notes, not evidence of configured services or completed provider tests. Versions observed in npm registry: Zod 4.6.7, PGlite 0.6.3, @supabase/ssr 0.12.7 and @supabase/supabase-js 2.120.0. Only Zod and PGlite were added, respectively as runtime and test dependencies. Check official sources and current compatibility again before implementing integrations.

- Supabase SSR: https://supabase.com/docs/guides/auth/server-side/creating-a-client — verified claims and cookie refresh in Next proxy; do not use unverified session data for authorization. Respect cookie/cache handling. Storage requires policies: https://supabase.com/docs/guides/storage/security/access-control. API grants and RLS are both needed: https://supabase.com/docs/guides/api/securing-your-api.
- Supabase recommends real role-based pgTAP and application tests, including cross-user access and policy mutation tests: https://supabase.com/docs/guides/database/postgres/testing-row-level-security and https://supabase.com/docs/guides/local-development/testing/overview. PGlite is an embedded PostgreSQL suitable for preliminary tests (https://pglite.dev/docs/about) but the simulation here is not a Supabase integration or concurrent session test.
- Dodo recommends checkout sessions and verified webhooks; its Next adapter portal does not perform caller authorization: https://docs.dodopayments.com/developer-resources/nextjs-adaptor and https://docs.dodopayments.com/developer-resources/integration-guide. Checkout expiry and reservation expiry can differ; a late successful payment must be reconciled, not silently rejected or treated as safe. No checkout or webhook was implemented.
- Next route handlers are public endpoints requiring authorization, with GET caching implications under Cache Components: https://nextjs.org/docs/app/getting-started/route-handlers.
- Gmail OAuth offline flow and minimal gmail.send scope: https://developers.google.com/workspace/gmail/api/auth/web-server and https://developers.google.com/workspace/gmail/api/auth/scopes; Gmail sends RFC 2822 MIME via base64url raw: https://developers.google.com/workspace/gmail/api/guides/sending. No OAuth flow or delivery implemented.
- Search Console reports need actual property access and dates: https://developers.google.com/webmaster-tools/v1/api_reference_index. Scaled content designed primarily to manipulate search ranking is prohibited regardless of how generated: https://developers.google.com/search/docs/essentials/spam-policies.
- Vercel environment changes affect new deployments (https://vercel.com/docs/projects/environment-variables); production-only cron behavior: https://vercel.com/docs/cron-jobs/quickstart. No deployment was performed.
- Offline continuation added `@supabase/ssr` 0.12.7 and `@supabase/supabase-js` 2.120.0. Local runtime emitted a Node 20 deprecation warning; use Node 22+ and recheck deployment runtime before launch. No provider connection was exercised.

## Repair pass research — accessed 9 December 2026

Entries below were read from the **installed** documentation in
`node_modules/next/dist/docs/` and from the package registry, because several external
documentation hosts are blocked from this sandbox (fonts.googleapis.com, gstatic.com,
raw.githubusercontent.com, cdn.playwright.dev, deb.debian.org). Where a decision depends
on an unreachable host, the decision is listed as pending live verification.

| Source | Access date | Decision taken |
| --- | --- | --- |
| `node_modules/next/dist/docs/app/getting-started/caching.md` | 2026-12-09 | `cacheComponents` makes GET route handlers follow the page prerendering model; request-dependent work must not be cached. Ad serving therefore happens per request in dynamic route handlers, and the public shell stays static. |
| `.../guides/authentication-with-cache-components.md` | 2026-12-09 | A session read cannot be part of the static shell. Admin/advertiser routes read the session at request time; the authenticated UI streams for that user and is never cached publicly. |
| `.../guides/instant-navigation.md`, `.../route-segment-config/instant.md` | 2026-12-09 | `export const instant = false` is the supported opt-out for session-dependent routes; `export const prerender = false` is not a Cache Components segment config, so it was removed from the admin routes. |
| `.../messages/blocking-prerender-metadata-runtime.md` (via build error) | 2026-12-09 | A catch-all `/admin/[section]` route failed metadata prerendering. Replaced with explicit route folders (`/admin/articles`, `/admin/ai-studio`, …) rather than disabling metadata. |
| `.../file-conventions/route-segment-config/*` | 2026-12-09 | `dynamic = "force-dynamic"` is rejected alongside `cacheComponents` — removed from all ad/contact/admin route handlers; request data (search params, cookies, body) already makes them dynamic. |
| npm registry (`registry.npmjs.org`) | 2026-12-09 | `@fontsource/poppins@5.3.1` bundles woff2 locally → build no longer depends on Google Fonts. `dodopayments@2.65.0` (sole dep `standardwebhooks`) installed for the subscription layer; `@sparticuz/chromium@158.0.1` added for browser QA but cannot run (see REPAIR_AUDIT). |
| `node_modules/next/dist/docs/app/api-reference/functions/generate-metadata.md` | 2026-12-09 | Metadata follows component rules under Cache Components; no runtime data was introduced into metadata. |
| Supabase SSR / RLS / Storage policies (from earlier entries, re-applied) | 2026-12-09 | `auth.getUser()` on the server for identity; roles from `user_roles`; service role confined to `server-only` modules; storage policies scoped to the advertiser's own folder. Hosted verification still pending credentials. |
| Dodo webhooks / subscription lifecycle (from earlier entries) | 2026-12-09 | Kept as pending: no credentials, so no checkout, webhook or portal code path is presented as working. |

Decisions superseded by this pass:

- The earlier plan to deliver contact messages through the Gmail API is **cancelled**.
  Contact submissions are stored in Supabase and surfaced to administrators; the public
  page also shows a `mailto:` link. No email vendor is used.
- The earlier plan to use GA4 and Search Console for admin reporting is **cancelled**.
  Analytics is Orindle first-party (ad ledger + article records); SEO management is an
  internal, deterministic audit of our own pages.
