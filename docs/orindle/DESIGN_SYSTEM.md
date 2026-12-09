# Orindle Design System

Authoritative shared visual tokens, layout rules and component contracts for the Orindle
News application. **Stage 1 (public site) defines this document; Stages 2–3 (admin and
advertiser dashboards) must read and reuse it** rather than inventing new tokens.

- Status: living document, v1.0 — 8 December 2026
- Reference images: **none were supplied to, embedded in, or used by this build.** All
  rules below were implemented from the written specification in the Stage 1 prompt.
- Scope: public website now; dashboard stages may add *namespaced* tokens (e.g.
  `--color-dash-*`) but must not change the core tokens below.

## 1. Design personality

A calm, confident, modern editorial magazine: clear grids, white surfaces, strong
headlines, subtle 1px borders, compact metadata, restrained accent use, dark footer.
Not a SaaS landing page, not a loud gradient template. No neon, no glassmorphism, no large
soft-shadow cards.

## 2. Color tokens

Defined centrally as CSS variables in `src/app/globals.css` and exposed to Tailwind v4
through `@theme`.

| Token | Value | Tailwind utility | Usage |
| --- | --- | --- | --- |
| `--color-page` | `#F4F4F4` | `bg-page` | Page background behind the central panel |
| `--color-surface` | `#FFFFFF` | `bg-surface` | Central panel, cards, header, forms |
| `--color-ink` | `#111111` | `text-ink` | Primary text, headlines |
| `--color-ink-secondary` | `#737373` | `text-ink-secondary` | Secondary text, excerpts, bylines |
| `--color-ink-muted` | `#8A8A8A` | `text-ink-muted` | Metadata (dates, reading time) — min 4.5:1 on white for small text; used at ≥12px semibold where contrast is marginal |
| `--color-line` | `#E6E6E6` | `border-line` | Borders, dividers |
| `--color-accent` | `#2864D9` | `text-accent` `bg-accent` `border-accent` | Links, active states, focus ring, primary buttons |
| `--color-accent-strong` | `#1F51B8` | `bg-accent-strong` | Accent hover/pressed (contrast-safe darker) |
| `--color-footer` | `#151515` | `bg-footer` | Dark footer background |
| `--color-error` | `#B42318` | `text-error` `border-error` | Errors (≥4.5:1 on white) |
| `--color-success` | `#067647` | `text-success` | Success states (used only for real successes) |
| `--color-warning` | `#B54708` | `text-warning` | Warnings, honest "not connected yet" notices |

Rules: no gradients as identity; accent used sparingly (active nav, links, focus, primary
CTA). Body text never uses `--color-ink-muted`. Never convey state by color alone.

## 3. Typography

- Family: **Poppins** (400/500/600/700) via `next/font/google` (self-hosted at build),
  variable `--font-poppins`; fallback stack `"Poppins", ui-sans-serif, system-ui,
  "Segoe UI", Roboto, Helvetica, Arial, sans-serif`. Never invent another family.
- Scale (mobile first; desktop in parentheses):

| Role | Size / line-height |
| --- | --- |
| Mobile H1 (article/page) | 28–34px / 1.12–1.2 (desktop article H1 36–44px) |
| H2 | 21–26px mobile / 24–30px desktop |
| H3 | 18–22px |
| Body / article text | 16px / 1.65–1.8; measure 60–75ch where practical (article column max 720px) |
| Card title | 15–19px by hierarchy, weight 600, line-height 1.3 |
| Metadata | 11–13px, weight 500, `text-ink-muted` |
| Nav links | 13–14px desktop, weight 500 |
| Labels/chips | 11–12px, weight 600, limited uppercase with 0.04em tracking |

- Headlines bold (600/700), body regular (400). No forced justification. No all-caps
  paragraphs.

## 4. Shape, spacing, elevation

- Spacing rhythm: 4/8px scale (Tailwind defaults).
- Card radius: 6px (`rounded-card`); buttons/inputs: 4–6px; chips: 4px (restrained, not
  oversized pills).
- Borders: 1px `--color-line`. Shadows: none or ≤ `0 1px 2px rgb(0 0 0 / 0.05)`.
- Images: fixed aspect containers — 16:9 cards/hero, `object-fit: cover` only when crop
  preserves essential context; always reserve dimensions (CLS).
- Dividers: 1px, low contrast.

## 5. Layout shell

### 5.1 Central panel (all viewports)

- Everything public — header, navigation, main content, internal editorial sidebar, footer
  — lives in one centered **central panel** (`max-width: 1180px`, `width: 100%`,
  `background: #FFFFFF`, min side gutter 16px on mobile).
- Page background `#F4F4F4` shows around/below the panel.
- Breakpoints (mobile-first): `sm 640` · `md 768` · `lg 1024` · `xl 1280` · `2xl 1600`.

### 5.2 Mobile (designed first)

- Single column; gutters 16–20px; wordmark left, search + hamburger right; drawer nav
  (focus-trapped dialog, Escape closes); tap targets ≥ 44×44px; no outer ad rails; no
  horizontal overflow at 360px.

### 5.3 Tablet (768–1280)

- One central panel; single main column; internal sidebar only if ≥1024 and readable;
  no outer rails; touch-friendly nav.

### 5.4 Wide desktop ad rails

- Outer rails are **ad-only**: never header, nav, footer or editorial content.
- Exactly **five 16:9 slots per rail**, stacked top-to-bottom, sized so the whole stack
  fits the viewport (authoritative model, updated 2026-12-09 — see `REPAIR_AUDIT.md`):

```
slotMax     = floor((innerHeight − 16 padding − 4 × 2 × 8px gaps) / 5)
wFromHeight = slotMax × 16 / 9
wFromCols   = (innerWidth − 2 × 12 gap − 900 min centre) / 2
slotW       = floor(min(wFromHeight, wFromCols, 340))
slotH       = min(floor(slotW × 9 / 16), slotMax)
railW       = floor(slotH × 16 / 9)
panel       = min(1180px, innerWidth − 24px − 2 × railW)
rails ON ⇔ slotW ≥ 150 ∧ railW ≥ 150 ∧ panel ≥ 900
```

- The activation decision is derived from the geometry (roughly 1238px wide at 1000px
  tall, 1280×800 and up on common laptops); there is no fixed 1600px cutoff.
- One model, three consumers: the pure function in `src/lib/rails.ts`, the pre-paint inline
  script (sets `html[data-rails]`, `--rail-w`, `--slot-h`, `--rail-h`, `--rail-gap`,
  `--panel-w`) and the CSS grid. Unit tests assert the rendered column/row math.
- The shell is an explicit 5-column grid
  `var(--rail-w) var(--rail-gap) minmax(0, var(--panel-w)) var(--rail-gap) var(--rail-w)`;
  the rail inner grid is `repeat(5, var(--slot-h))` with `gap: 8px; padding: 8px 0`, and
  `--rail-h` equals that total, so the fifth slot always ends inside the viewport.
- Rails use sticky positioning (`top: 0`) with `overflow: hidden` on the rail only; they
  never overlap the centre panel (grid tracks).
- Without JS the rails stay hidden (progressive enhancement).
- At 1280px and below rails are always off; at heights/widths where geometry fails (e.g.
  1728×1117 with a 960px panel floor) the site falls back to the tablet/inline layout —
  this is measured, not guessed from device labels.
- Stage 1 renders each slot as a quiet structural `AdSlotShell` empty state (label
  "Advertisement", honest not-connected note, no dummy logos/creatives). Stage 4 replaces
  contents with real creatives.

## 6. Component contracts

| Component | Rules |
| --- | --- |
| `PublicHeader` | White, 1px bottom border, ~64px mobile / 72px desktop; wordmark "Orindle News" left; desktop category nav; search + hamburger actions; inside panel |
| `MobileNav` | Client dialog; aria-modal, focus trap, Escape/overlay close, returns focus; ≥44px rows |
| `PublicFooter` | `#151515`, inside panel, 3 columns (brand / categories / company & legal); stacks on mobile; links only to real routes; RSS link to `/rss.xml` |
| `StoryCard` | White, 6px radius, 1px border; 16:9 image; category chip; title 600; meta line (Orindle Editorial Team · date · reading time) |
| `ArticleCard` / `ArticleListItem` | Same tokens; list variant for chronological feeds |
| `EmptyState` | Icon-free typographic block: 18px semibold title, 14–15px secondary copy, optional action link; tone variants: neutral (default), notice |
| `Skeleton` | `#E6E6E6` shimmer respecting `prefers-reduced-motion`; used only for real waits |
| `Button` | 4–6px radius; primary = accent bg / white text; secondary = white bg / 1px border; ghost = text; all with hover/focus/active/disabled states; focus ring 2px accent offset 2px |
| `AdSlotShell` | 16:9 (rails) or fluid (inline); 1px dashed `#E6E6E6`; label "Advertisement" 10px uppercase; honest "not connected" copy; never imitates an editorial card |
| `InlineAdOpportunity` | Inserted only between article sections on long articles; labeled Sponsored/Advertisement; Stage 4 comfort engine may omit |
| `Breadcrumbs` | nav landmark, ordered list, last = current (aria-current) |
| `CategoryLabel` | Small chip, restrained; links to category page |
| `Pagination` / Load More | Rendered only when real additional data exists — never a fake button |
| `SearchForm` | Labeled input + submit; loading, empty, error states; results single-column on mobile |
| `ContactForm` | Labeled fields, inline accessible errors (aria-describedby), char limits, honeypot, honest submit states |
| `ShareActions` | Copy-link with real clipboard behavior + truthful feedback; share intents only for real URLs |
| `AuthForm` | Branded card; password visibility toggle; validation; honest "not connected yet" on submit in Stage 1 |

## 7. States & honesty rules (global)

- Every control performs a real action or shows a truthful disabled/integration state.
- "Not connected yet" notices use `--color-warning` tone and explain what will happen in
  the launch stage. Never fake success, never fake data.
- No "Demo/Draft/For Review" labels on public pages. Admin-only statuses belong to Stage 2+.
- No fabricated statistics, testimonials, logos, corrections, or legal particulars.

## 8. Accessibility (WCAG 2.2 AA target)

Semantic landmarks; one H1 per page; visible focus everywhere; keyboard operability for
menu/search/share/dialogs; alt text for meaningful images, `alt=""` decorative; contrast
≥4.5:1 text / ≥3:1 UI; `prefers-reduced-motion` respected; no autoplay media; forms with
programmatic labels and error association; skip-to-content link.

## 9. Performance rules

Server Components by default; client JS only for genuine interactivity (menu, forms,
share, filters); explicit image dimensions; `next/font` optimization; lazy below-fold
media; no fake delays; safe caching of published content only. Targets at p75: LCP ≤2.5s,
INP <200ms, CLS <0.1 — measure, never promise a universal 0.5s.

## 10. Advertising ethics

Clear "Advertisement/Sponsored" labeling; never disguised as editorial; no forced
interactions; no fake countdowns/urgency; reader comfort outranks ad fill (comfort engine
may drop inline slots); pricing transparent ($99 USD/month recurring, 20-membership launch
cap, no position selection, no delivery guarantees).


## Brand mark update

The owner subsequently supplied the Orindle symbol after the initial textual-reference build. The black background was removed and the supplied mark rendered in dark ink on light surfaces (white on the dark footer). `public/brand/orindle-mark.png` is the reusable transparent mark; `src/app/icon.png` is its transparent favicon. The Stage 1 statement that no reference screenshots were supplied remains accurate for that stage.
