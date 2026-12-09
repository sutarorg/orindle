# Orindle News

Production domain: **https://orindle.com** · Updated: 9 December 2026

Orindle News is a mobile-first editorial publication covering AI, technology and
business developments shaping how people work, earn, build and innovate. This
repository holds the complete Orindle application across four build stages:

| Area | Scope | Status |
| --- | --- | --- |
| Public website | All public routes, design system, desktop ad rails, first-party ads | ✅ Built |
| Admin workspace | 8 sections, server-protected, Supabase-backed, Master Prompt + import | ✅ Built — live verification needs Supabase + Dodo credentials |
| Advertiser workspace | 6 sections, server-protected, own records only, profile + creative upload | ✅ Built — billing checkout awaits Dodo credentials |
| Backend | Supabase Auth/RLS/migrations, article + admin + advertiser services, ad ledger | ✅ Migrations and services written; hosted RLS tests pending credentials |
| Payments | Dodo $99/month membership, capacity reservation (20), webhooks | ⛔ Blocked — no Dodo credentials supplied |
| Email/analytics vendors | None. Contact stored in Supabase; analytics first-party | ✅ Removed GA4, Search Console and Gmail entirely |

See `docs/orindle/REPAIR_AUDIT.md` for the defect list, root causes and evidence, and
`DEPLOYMENT.md` for setup.

## Stack

- **Next.js 16.5.1** (App Router, Turbopack, Cache Components) · **React 19.3.1**
- **TypeScript 5** · **Tailwind CSS v4** (CSS-first tokens in `src/app/globals.css`)
- **Poppins** bundled locally from `@fontsource/poppins` (no network at build)
- **Vitest** (unit) · **Playwright** (browser QA + screenshots)

## Commands

```bash
npm install          # install dependencies
npm run dev          # dev server → http://localhost:3000
npm run build        # production build (required before start/test)
npm run start        # serve the production build
npm run lint         # ESLint (must be error-free)
npm test             # vitest unit tests
npm run test:e2e     # Playwright e2e + screenshots (starts :3000 prod, :3001 fixtures)
```

### Test-fixture mode (QA only — never production)

```bash
ORINDLE_ENABLE_TEST_FIXTURES=1 npm run dev   # sample content for populated-UI QA
```

When the flag is set, the shell shows a permanent orange **“Test fixtures enabled”**
banner and `src/lib/fixtures.ts` sample articles become visible. Production builds
must never set this variable. Default mode is strictly empty/truthful — no fake
articles, users, metrics or testimonials anywhere.

## Documentation (`docs/orindle/`)

| File | Purpose |
| --- | --- |
| `research-log.md` | Live documentation/version research with dates and decisions |
| `01-public-frontend-spec.md` | Public frontend specification as built |
| `REPAIR_AUDIT.md` | Repair audit: defects, root causes, fixes, test evidence (2026-12-09) |
| `DESIGN_SYSTEM.md` | **Authoritative** tokens, typography, layout, component rules (Stages 2–3 reuse) |
| `ROUTE_MAP.md` | Every route, its file and rendering mode |
| `DATA_CONTRACTS.md` | TypeScript interfaces and HTTP contracts |
| `QA_MATRIX.md` | Viewport/state test matrix with actual results |

## Project layout

```
src/app/                 routes (public site, SEO files: sitemap, robots, rss, OG image)
src/components/          header/footer/rails, story & article components, forms, UI kit
src/lib/                 types, content, repository, rails geometry, ads (rotation +
                         service), admin/advertiser data services, editorial prompt,
                         validation, SEO helpers, rate limiting, server auth
tests/e2e/               Playwright specs (rails geometry, admin, advertiser, forms, a11y)
supabase/migrations/      additive SQL migrations (apply in filename order)
docs/orindle/            stage documentation
```

## Stage 1 guarantees

- Mobile-first at 360 px, enhancing through 1920 px; no horizontal overflow.
- Wide-desktop outer ad rails: five 16:9 slots per side, geometry computed pre-paint
  (unit-tested), hidden whenever the central panel would get too narrow.
- Every control has a real action or a truthful “not connected yet” state — no dead
  buttons, no fake success, no demo labels.
- Contact form writes to Supabase via `POST /api/contact` (rate-limited + honeypot) and
  offers a pre-filled `mailto:` fallback when the database is not configured. No email
  provider is involved.
- WCAG 2.2 AA target: landmarks, skip link, focus management, keyboard dialogs,
  labeled forms, contrast-checked tokens, `prefers-reduced-motion`.
- SEO: canonical URLs, per-route metadata, sitemap, robots, RSS, JSON-LD,
  `noindex` on search, single “Orindle Editorial Team” byline, no fake structured data.


## Admin workspace

`/admin` is server-protected: the workspace layout verifies the Supabase session and the
`admin` role in `public.user_roles`, redirects signed-out visitors to
`/admin/login?next=…`, and shows a truthful 403 for signed-in non-admins. Without
Supabase configured it renders a setup screen with no data and no controls.

`/admin/login` is the administrator door and lives in its own route (`src/app/admin/login`,
outside the guarded `(workspace)` group so the guard cannot block it). Email + password go
to the server action `signIn`, which rate-limits per IP (10 / 5 min) and per email
(5 / 5 min), verifies the password with Supabase Auth, requires the `admin` role, and
signs a non-admin straight back out. `?next=` is sanitised to a same-origin `/admin`
path, the page is `noindex`, and no credential is ever written to local storage. The
advertiser sign-in at `/login` uses the same action without the role requirement. Sections: Overview, Articles, AI Publishing Studio
(Master Prompt + ten-article import), Advertising, Analytics (first-party only), SEO
Management (internal checks), Earnings & Payments, Settings. Every figure comes from a
real query; an empty table renders a no-records state, never a fabricated zero.

## Advertiser workspace

`/advertiser` requires a verified session and reads only that advertiser's own records
(profile, membership, creative, delivery). Business profile and 16:9 creative submission
are real server actions with server-side byte validation and private storage. Card
checkout and the customer portal are closed until Dodo Payments credentials are supplied —
no disabled buttons are shown for them.
