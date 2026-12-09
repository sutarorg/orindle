# Orindle — Stage 1 Public Frontend Specification (as built)

- Project: Orindle News · Domain: https://orindle.com · Date: 8 December 2026
- Stage 1 of 4: public website frontend only (no backend, no billing, no ads served).
- **Reference-image policy: no reference PNGs, screenshots, or UI images were supplied to,
  attached to, embedded in, or used by this build.** The entire visual design was
  implemented from the full textual specification in the Stage 1 prompt, recorded in
  `DESIGN_SYSTEM.md`.

## 1. Product identity (as implemented)

- Brand: Orindle · Masthead: **Orindle News** · Single editorial byline: **Orindle
  Editorial Team**. No author profile pages or routes exist.
- Editorial promise: "Technology, AI and business developments shaping how people work,
  earn, build and innovate."
- Scope: AI & technology news; software/productivity; small-business tech; freelancing &
  online business; e-commerce & digital entrepreneurship; marketing/SEO; startups; fintech;
  cybersecurity; future of work.
- Publication, not an AI-tool directory or SaaS page.

## 2. Architecture decisions

| Decision | Detail |
| --- | --- |
| Framework | Next.js 16.5.1 App Router, React 19.3.1, TypeScript 5.x, Tailwind CSS v4 (CSS-first `@theme`), ESLint flat config |
| Rendering | Server Components by default; Client Components only for: mobile nav, search form, contact form, auth forms, share actions, news filters (URL-driven) |
| Shell | Route group `(public)` with one layout: skip link → flex shell → left rail · central panel · right rail → footer inside panel |
| Fonts | Poppins 400/500/600/700 via `next/font/google` (self-hosted at build), system sans fallback |
| Ad rails | Pure pre-paint inline script computes geometry (unit-tested `src/lib/rails.ts`), sets `html[data-rails]` + `--rail-w`; five 16:9 slots per rail; hidden when geometry fails or width <1600px; no JS → no rails |
| Data | Typed `ContentRepository` (`src/lib/repository.ts`). Default mode `empty` → truthful empty states everywhere. `fixtures` mode only when `ORINDLE_ENABLE_TEST_FIXTURES=1` (test/QA environments only, with a visible test banner; never in production) |
| Honesty | No fake articles/users/revenue/testimonials/charts in default mode; no dead buttons; every Stage-1-only action shows a truthful "not connected yet" notice or performs a real client-side action |
| SEO | Per-route metadata + canonical, `metadataBase`, sitemap, robots, RSS, JSON-LD (Organization/WebSite/BreadcrumbList; Article only with real data), `noindex` on `/search` |

## 3. Page inventory & states (all built and polished)

| Route | Key content | States implemented |
| --- | --- | --- |
| `/` | Featured hero, Trending Now (+ View all → `/news`), Latest Stories, internal sidebar (Follow panel with real RSS, Popular, Latest), pagination (only when data exists) | empty (default), populated (fixtures), loading skeleton via `loading.tsx` |
| `/news` | Editorial intro, category filter chips (`?category=`, horizontal scroll on mobile), chronological list, pagination | empty, filtered-empty, populated |
| `/articles/[slug]` | Breadcrumb, category, H1, dek, byline, dates, reading time, share/copy-link, hero 16:9 + caption, structured body, inline ad opportunities (structural), sources, tags, related, internal sidebar | not-found (default), populated template (fixtures), 404 |
| `/category/[slug]` | Unique name + intro, featured slot, grid, topic links, pagination | empty, populated |
| `/topics/[slug]` | Unique intro, pillar slot, supporting sections, related topics | empty, populated |
| `/search` | Labeled form, filters (All/News/Guides/Reviews — actual data driven), results, loading/empty/error | empty query, no-results, populated, validation |
| `/about` | Mission, audience, coverage, editorial principles, research method, AI's role + human approval, corrections, ad separation; section nav | static |
| `/contact` | Reasons, form (name/email/subject/message/website honeypot), validation, privacy note, honest submit state, real `mailto:` fallback to tejassutar.business@gmail.com | validation errors, not-connected notice |
| `/advertise` | Audience (no invented stats), $99/mo recurring, 20 cap, no position selection, shared pool, rails/inline mechanics, specs, moderation, FAQ, recurring-billing disclosure, Sign Up + Login CTAs | static |
| `/editorial-policy` | Full policy + desktop TOC / mobile section nav | static |
| `/fact-checking` | Source hierarchy, corroboration, dates, attribution, pricing/statistics/media rules, fact vs opinion vs forecast, error reporting | static |
| `/corrections` | Reporting path, evaluation, material-change dating, contact | static |
| `/privacy` | Full structure: data collected (per feature), purposes, processors, retention, rights, transfers, contact; conditional wording for not-yet-active services; final factual review flagged for launch | static |
| `/terms` | Use, IP, editorial disclaimer, external links, availability, submissions, prohibited conduct, liability (subject to legal review), modifications, contact; **no invented company/jurisdiction** | static |
| `/cookies` | Necessary storage, analytics/advertising storage (conditional on activation), consent controls, preference changes | static |
| `/advertising-disclosure` | Labeling, shared model, editorial independence, no guarantees, review, sponsored links | static |
| `/login` `/signup` `/forgot-password` | Branded advertiser auth forms, validation, password visibility, honest not-connected state, no Google button (not configured) | validation, not-connected |
| 404 / error / loading / offline | Branded, explanatory, with next actions | global |

## 4. Content & editorial decisions

- Categories: the five specified in the pack (see `ROUTE_MAP.md`), each with a unique
  written introduction.
- Topic hubs: four launch hubs with unique intros; only indexable once substance exists
  (Stage 1 hubs contain real written introductions and structural sections; supporting
  lists show honest empty states).
- Homepage "Trending Now": section exists but states plainly that ranking begins when real
  audience signals are collected (Stage 4); View all → `/news`.
- Newsletter: **omitted** (no real subscription service — a dead form would violate the
  pack). Follow panel offers real RSS + `/news` links instead.
- Social icons: omitted until real destination accounts exist.
- Reading time/dates/trending badges appear only on fixture/real articles, never on
  placeholder blocks.

## 5. Advertising implementation (structural only)

- Wide-desktop outer rails: 5 × 16:9 per side, computed per `DESIGN_SYSTEM.md` §5.4;
  slots render `AdSlotShell` with the "Advertisement" label and an honest note that
  inventory is not yet connected. No dummy creatives/logos anywhere.
- Inline opportunities: `InlineAdOpportunity` components exist in the article body
  structure (positions after major sections) but render as quiet labeled shells; Stage 4's
  comfort engine may omit them (3–5 opportunities max on long articles).
- No transition ad in Stage 1 (Stage 4 feature, with its cooldown/session caps).

## 6. Integration assumptions (carried to Stage 4)

1. Content repository implementation swaps to Supabase without interface changes
   (`DATA_CONTRACTS.md` §7); trending must derive from real analytics.
2. Contact form → `POST /api/contact` → Supabase `contact_submissions`; contract in
   `DATA_CONTRACTS.md` §5; honeypot + per-IP rate limiting are server-enforced. No email
   provider is used; a `mailto:` link to tejassutar.business@gmail.com is also shown.
3. Auth forms → Supabase Auth (email/password; Google only if configured); admin
   provisioned server-side.
4. Ad rails/inline slots → `AdServeResponse` (`creative: null` keeps current shell).
5. No third-party analytics or search-console script is loaded anywhere. Measurement is
   Orindle first-party only, and the cookie/privacy wording matches that.
6. Fixture mode env var `ORINDLE_ENABLE_TEST_FIXTURES` must never be set in production
   (documented in launch checklist).

## 7. Missing legal facts (owner-supplied before launch — never invented)

- Registered business/entity name (if any) and registration number.
- Jurisdiction/governing law for Terms and Privacy.
- Physical/postal address for legal notices (a contact route exists via `/contact`).
- VAT/GST/tax treatment of the $99 subscription and refund policy details.

These are listed for Stage 4 `DEPLOYMENT.md` / launch checklist; the Terms page states
plainly that platform terms are provided by the site operator without fabricating
particulars.

## 8. Performance & a11y commitments implemented

- WCAG 2.2 AA target: landmarks, skip link, focus visibility, keyboard dialogs, form error
  association, contrast checked against tokens, `prefers-reduced-motion`, 44px targets.
- Core Web Vitals targets measured at p75 (LCP ≤2.5s, INP <200ms, CLS <0.1); explicit
  image dimensions, font subsetting, minimal client JS, no fake delays. No universal
  0.5s claim, no ranking guarantees, no dark patterns anywhere on the site.
