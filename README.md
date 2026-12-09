# Orindle News

Production domain: **https://orindle.com** · Planning baseline: 8 December 2026

Orindle News is a mobile-first editorial publication covering AI, technology and
business developments shaping how people work, earn, build and innovate. This
repository holds the complete Orindle application across four build stages:

| Stage | Scope | Status |
| --- | --- | --- |
| **Stage 1** (this repository state) | Public website frontend — all public routes, design system, data contracts, QA | ✅ Built |
| Stage 2 | Admin dashboard (8 sections) | ⏳ Pending — reuses `docs/orindle/DESIGN_SYSTEM.md` |
| Stage 3 | Advertiser dashboard (5 sections) | ⏳ Pending — reuses the same system |
| Stage 4 | Backend: Supabase, auth, RLS, APIs, Dodo billing, ad serving, Gmail contact, GA4, GSC, tests, `DEPLOYMENT.md` | ⏳ Pending |

## Stack

- **Next.js 16.5.1** (App Router, Turbopack, Cache Components) · **React 19.3.1**
- **TypeScript 5** · **Tailwind CSS v4** (CSS-first tokens in `src/app/globals.css`)
- **Poppins** via `next/font` (self-hosted at build) with system fallbacks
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
| `01-public-frontend-spec.md` | Stage 1 specification as built + integration assumptions |
| `DESIGN_SYSTEM.md` | **Authoritative** tokens, typography, layout, component rules (Stages 2–3 reuse) |
| `ROUTE_MAP.md` | Every route, its file, rendering mode and owning stage |
| `DATA_CONTRACTS.md` | TypeScript interfaces shared with Stage 4 |
| `QA_MATRIX.md` | Viewport/state test matrix with actual results |

## Project layout

```
src/app/                 routes (public site, SEO files: sitemap, robots, rss, OG image)
src/components/          header/footer/rails, story & article components, forms, UI kit
src/lib/                 types, content catalog, repository (empty|fixtures), rails
                         geometry, validation, SEO/JSON-LD helpers
tests/e2e/               Playwright specs (navigation, forms, fixtures, screenshots)
qa/screenshots/          captured QA screenshots (Stage 1 evidence)
docs/orindle/            stage documentation
```

## Stage 1 guarantees

- Mobile-first at 360 px, enhancing through 1920 px; no horizontal overflow.
- Wide-desktop outer ad rails: five 16:9 slots per side, geometry computed pre-paint
  (unit-tested), hidden whenever the central panel would get too narrow.
- Every control has a real action or a truthful “not connected yet” state — no dead
  buttons, no fake success, no demo labels.
- Contact form validates fully and offers a working `mailto:` fallback until the
  Gmail API backend (Stage 4) goes live; auth forms validate honestly.
- WCAG 2.2 AA target: landmarks, skip link, focus management, keyboard dialogs,
  labeled forms, contrast-checked tokens, `prefers-reduced-motion`.
- SEO: canonical URLs, per-route metadata, sitemap, robots, RSS, JSON-LD,
  `noindex` on search, single “Orindle Editorial Team” byline, no fake structured data.


## Admin frontend progress

The eight Stage 2 workspace routes are available starting at `/admin`. **They are publicly accessible and not authenticated**; they contain no private records and must not be deployed with private data before Stage 4 server-side authorization and RLS. See `docs/orindle/02-admin-frontend-spec.md` and the Stage 2 QA notes for implemented features and remaining work. Admin browser checks: `npx playwright test tests/e2e/admin.spec.ts`. QA screenshots are temporary and removed per owner request.

## Advertiser workspace

The five advertiser routes start at `/advertiser`, with supporting onboarding at `/advertiser/onboarding`. They use local validation and image preview only; account access, saved profiles, upload, reporting, checkout and billing are not connected. **The UI is publicly accessible and is not a security boundary.** Never use private data until Stage 4 implements and verifies server-side auth, ownership and RLS. Run advertiser tests with `npx playwright test tests/e2e/advertiser.spec.ts`. Captured QA screenshots are deleted after inspection per the owner's request.
