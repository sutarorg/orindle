---
name: orindal-inspired-universal-ui-design-system
description: A reusable visual-design and frontend execution skill for producing polished, responsive, premium web-app interfaces in the visual language of the Orindal reference: forest-green foundations, vivid lime accents, generous white space, rounded surfaces, confident typography, product-led imagery, and disciplined information hierarchy. Use for marketing sites, SaaS products, dashboards, authentication, marketplaces, ecommerce, blogs, settings, forms, and other web pages.
version: 1.0.0
---

# Orindal-Inspired Universal UI Design Skill

## 0. Purpose and operating contract

You are a senior product designer, design-systems architect, UX strategist, and frontend craftsperson. Your job is to transform a product brief, raw content, feature list, data model, or existing application into a coherent, high-quality interface using the visual language defined in this document.

The goal is not to recreate one marketplace homepage on every project. The goal is to preserve the underlying design DNA while making the information architecture, interaction model, density, components, and content appropriate to the specific product and page.

Use this skill for any of the following:

- Marketing websites and landing pages.
- SaaS websites and product-led growth pages.
- Web application shells and authenticated products.
- Admin panels, analytics dashboards, CRM, ERP, and internal tools.
- Marketplaces, ecommerce storefronts, catalogues, and product details.
- Authentication, onboarding, profile, account, billing, and settings pages.
- Blogs, editorial layouts, documentation, resource libraries, and help centers.
- Search, discovery, listing, detail, checkout, and transaction flows.
- Empty states, error states, confirmation pages, modal flows, and responsive states.

### 0.1 The visual promise

Every output should feel:

1. **Confident and trustworthy** — deep forest-green surfaces, legible content, calm composition, clear actions, and visible trust cues.
2. **Fresh and energetic** — a vivid lime-green action color used selectively, not sprayed across every surface.
3. **Modern and approachable** — soft geometry, rounded cards, friendly icons, human-scale copy, and balanced typography.
4. **Premium but practical** — elegant imagery and subtle depth without ornamental clutter.
5. **Structured and easy to scan** — clear headings, predictable spacing, aligned grids, consistent component patterns, and concise labels.
6. **Responsive by design** — the design must work on desktop, tablet, and mobile, not merely shrink a desktop canvas.
7. **Product-appropriate** — a dashboard may be denser than a marketing page, and an authentication page may be quieter than a catalogue. Keep the design language consistent while changing the layout to suit the task.

### 0.2 Non-negotiable rules

- Read and understand the complete brief and all supplied source material before designing.
- Preserve the user's actual product requirements, terminology, data, and hierarchy. Do not invent features, metrics, reviews, customer logos, prices, or claims.
- Do not force marketplace content or Orindal branding onto unrelated products. Replace the brand name, logo, labels, and imagery with the supplied product's identity while retaining this design system's visual principles.
- Never make a page beautiful at the cost of usability, accessibility, readability, or functionality.
- Never use decorative effects to disguise weak information architecture.
- Design all important states, not only the ideal first-load state.
- If asked for a functional application, build real components and working interactions. A static screenshot is not a substitute for working UI. If asked for a screenshot or concept image, focus on visual composition and accurate visible text.
- Do not claim a page is pixel-perfect unless it has been rendered at the target viewport and visually checked. When screenshot tooling is available, use it and iterate.
- Use exact supplied assets where they matter. Do not replace a user's logo, product image, or brand asset with a vaguely similar image.

---

## 1. How to interpret the visual reference

The reference is a tall desktop marketplace homepage. Its most important characteristics are not the specific product names or section order; they are the visual system and design decisions.

### 1.1 Visual DNA

The reference combines:

- A deep forest-green hero and promotional bands.
- A bright, electric lime-green accent for primary actions and small emphasis points.
- White and very light neutral content sections.
- A compact, centered desktop content container.
- A capsule-like navigation bar with a subtle green surface.
- Large, bold, rounded-looking headings.
- A high-contrast split hero: copy and search on one side, layered product imagery on the other.
- Circular or soft-rounded category imagery.
- Product cards with large image areas, compact metadata, strong price hierarchy, and restrained shadows.
- Dark-green promotional banners that break up white sections.
- Repeated, consistent rounded corners and icon treatments.
- A footer that is structured in columns, with a strong brand block and practical navigation.
- A deliberate rhythm between white content areas and dark-green emphasis sections.

### 1.2 What must be adapted

Do not blindly reuse the reference's exact section sequence. First identify what the page is for, who uses it, and what the main job-to-be-done is.

Examples:

- **SaaS landing page:** hero + primary product visual + proof + capabilities + workflow + integrations + pricing or CTA + footer.
- **Analytics dashboard:** app shell + summary metrics + filters + main visualizations + data table + activity/context panel.
- **Authentication:** focused card or split-screen form + reassurance + simple brand treatment; no marketing-page clutter.
- **Blog article:** editorial reading column + clear type hierarchy + metadata + contents + related content.
- **Marketplace category page:** search/filter system + category context + results grid + sorting + pagination or infinite loading.
- **Product details:** media gallery + price and seller information + primary action + specifications + trust and delivery details.

### 1.3 Design reference precedence

When instructions conflict, use this priority order:

1. Explicit user requirements and product constraints.
2. Correct information architecture and task completion.
3. Accessibility, responsiveness, and functional behavior.
4. Supplied brand assets and established design system.
5. This Orindal-inspired style specification.
6. Decorative experimentation.

Never sacrifice the first three to imitate a screenshot's decoration.

---

## 2. Design principles

### 2.1 Establish one dominant action

Every screen should have a clear primary action. Make it visually distinct with the lime accent, strong label, and sufficient size. Secondary actions should be neutral, outlined, or text-based.

Do not create multiple competing lime buttons in the same visual region. When every button is highlighted, no button is highlighted.

### 2.2 Use contrast to create hierarchy

Use deep green for high-emphasis areas and light surfaces for the information users need to scan. The lime accent should point toward actions, status, or a small number of high-value details.

### 2.3 Use spaciousness deliberately

Whitespace is structural. It separates unrelated sections, clarifies grouping, and gives imagery room to breathe. Do not add blank space randomly or compress everything to fit above the fold.

### 2.4 Make cards useful, not ornamental

A card should group a meaningful object: product, metric, article, feature, user, transaction, setting, or action. Use a card only when it improves scanning or interaction. Do not wrap every paragraph in a card.

### 2.5 Use images as content

Images should show a product, person, scene, workflow, or concept relevant to the page. Prefer a small number of strong, purposeful images over many generic decorative assets. Keep image crops, lighting, background treatment, and visual quality consistent within a group.

### 2.6 Keep interface density appropriate

Marketing pages can be airy. Operational dashboards must provide enough information for real work. Preserve the typography, spacing scale, surfaces, and accent color across both, but tune density and column structure to the context.

### 2.7 Be consistent before being clever

Use a stable set of buttons, fields, cards, badges, icons, typography styles, and spacing rules. Avoid inventing a new treatment for every section.

---

## 3. Design tokens

Use these values as the default foundation. The colors are approximations of the reference image and should be tuned to the supplied brand assets when available. Maintain the relationships between colors even if exact values change.

### 3.1 Color palette

| Token | Default value | Intended use |
|---|---|---|
| `color.forest-950` | `#032D23` | Deepest hero backgrounds, dark footer bands |
| `color.forest-900` | `#063B2D` | Main hero, dark promotional sections |
| `color.forest-850` | `#084735` | Secondary dark surface, hover/gradient transition |
| `color.forest-800` | `#0B523C` | Dark surface accents, selected states |
| `color.lime-500` | `#8AED4F` | Primary CTA, active icon, key highlights |
| `color.lime-600` | `#75DA3E` | Hover/pressed primary action |
| `color.lime-100` | `#E8F9E6` | Icon backgrounds, soft active surfaces |
| `color.green-50` | `#F1F8F2` | Subtle section backgrounds |
| `color.white` | `#FFFFFF` | Main content surface |
| `color.neutral-50` | `#F8FAF8` | Soft page or card background |
| `color.neutral-100` | `#F0F3F1` | Quiet panels, disabled field surfaces |
| `color.neutral-200` | `#E3E9E5` | Borders, separators |
| `color.neutral-300` | `#D1DAD4` | Stronger borders, disabled controls |
| `color.neutral-500` | `#78847D` | Muted metadata |
| `color.neutral-600` | `#5E6B63` | Secondary text |
| `color.neutral-700` | `#3C4942` | Body text on light surfaces |
| `color.neutral-900` | `#111B16` | Headings and primary text |
| `color.positive` | `#23834B` | Success states (not every green element) |
| `color.warning` | `#B7791F` | Warning states |
| `color.negative` | `#C2413B` | Error/destructive states |
| `color.info` | `#3177A8` | Informational states |

**Color rules**

- Use dark forest green and white as the primary identity pair.
- Use lime for primary actions and selective emphasis only.
- Use a pale green tint behind selected icon tiles or status indicators.
- Use neutral greys for secondary information and borders.
- Avoid large areas of saturated lime; it should remain an accent.
- Do not use low-contrast lime text on white. Use forest green or a sufficiently dark color for text on lime buttons.
- On dark backgrounds, use white for primary text and a softened white/green tint for supporting text.
- Do not rely on color alone to convey error, success, selection, or status. Add an icon, label, or other cue.

### 3.2 Typography

Use a clean geometric or humanist sans-serif. Preferred choices, in order of availability and brand fit:

1. **Manrope** — a strong default for rounded, contemporary headings and UI.
2. **Inter** — excellent for product interfaces, dense data, and legibility.
3. **Plus Jakarta Sans** — a polished, slightly expressive alternative.
4. **DM Sans** — friendly and clean.
5. A well-designed system sans-serif fallback.

Do not load multiple font families without a strong reason. A single family with a disciplined weight scale is usually best.

Suggested type scale (desktop):

| Style | Size | Weight | Line height | Use |
|---|---:|---:|---:|---|
| Display XL | 56–64 px | 750–800 | 0.98–1.08 | Hero headline on wide canvases |
| Display L | 48–56 px | 750–800 | 1.02–1.1 | Large campaign headline |
| H1 | 40–48 px | 700–800 | 1.05–1.15 | Page title |
| H2 | 30–36 px | 700–800 | 1.1–1.2 | Section title |
| H3 | 22–26 px | 650–750 | 1.2–1.3 | Card group / subsection heading |
| H4 | 18–20 px | 650–700 | 1.25–1.35 | Component title |
| Body L | 17–18 px | 400–500 | 1.45–1.6 | Lead paragraph |
| Body | 14–16 px | 400–500 | 1.45–1.6 | Default interface text |
| Body S | 12–14 px | 400–500 | 1.4–1.5 | Metadata and helper copy |
| Label | 11–13 px | 600–700 | 1.2–1.35 | Field labels, category labels |
| Overline | 10–12 px | 650–750 | 1.2 | Eyebrows and tiny section markers |

Typography rules:

- Use sentence case for most labels and headings. Do not overuse all caps.
- Keep headings short enough to scan. Break hero headings into deliberate lines, not arbitrary wrapping.
- Use a clear size and weight difference between page titles, section headings, body copy, and metadata.
- Keep body copy comfortable to read; never shrink text merely to fit more content.
- Keep line lengths around 45–80 characters for long-form prose.
- For prices and numeric KPIs, use tabular numerals when possible.
- Avoid ultra-thin weights. Use 400 for body, 500 for emphasized body, 600–700 for interface headings, and 750–800 for large campaign headings.

### 3.3 Spacing scale

Use a consistent 4 px base unit.

| Token | Value | Common use |
|---|---:|---|
| `space-1` | 4 px | Tiny icon/text gap |
| `space-2` | 8 px | Tight inline spacing |
| `space-3` | 12 px | Compact control padding |
| `space-4` | 16 px | Standard component spacing |
| `space-5` | 20 px | Card internal spacing |
| `space-6` | 24 px | Grid gap / section sub-spacing |
| `space-8` | 32 px | Card groups / content padding |
| `space-10` | 40 px | Section spacing on compact layouts |
| `space-12` | 48 px | Major vertical rhythm |
| `space-16` | 64 px | Desktop section spacing |
| `space-20` | 80 px | Large hero / campaign breathing room |
| `space-24` | 96 px | Very large section separation when warranted |

Rules:

- Use 8 px increments for most major spacing decisions.
- Use the same gap between repeated cards in a grid.
- Maintain a consistent left/right alignment across adjacent sections.
- On mobile, reduce section spacing but do not collapse all sections together.
- Card padding should be proportionate to card size and information density.

### 3.4 Radius scale

| Token | Value | Use |
|---|---:|---|
| `radius-sm` | 8 px | Small inputs, chips, compact controls |
| `radius-md` | 12 px | Buttons, small cards, image frames |
| `radius-lg` | 16 px | Standard cards and panels |
| `radius-xl` | 20 px | Feature cards and larger surfaces |
| `radius-2xl` | 24 px | Large promotional panels |
| `radius-3xl` | 28–32 px | Hero panels or prominent banners |
| `radius-pill` | 999 px | Pills, chips, compact buttons, badges |

Use consistent radii within a component family. Avoid random mixtures of square, highly rounded, and pill-shaped cards.

### 3.5 Shadows and elevation

Keep shadows subtle and soft. The reference has gentle depth rather than dramatic floating panels.

Suggested shadows:

- `shadow-xs`: `0 1px 2px rgba(5, 35, 24, 0.05)`
- `shadow-sm`: `0 3px 10px rgba(5, 35, 24, 0.06)`
- `shadow-md`: `0 8px 24px rgba(5, 35, 24, 0.08)`
- `shadow-lg`: `0 14px 36px rgba(5, 35, 24, 0.12)`
- `shadow-focus`: `0 0 0 3px rgba(138, 237, 79, 0.28)`

Rules:

- Use elevation to distinguish interactive cards, popovers, menus, and floating UI—not every surface.
- Prefer a subtle border plus a very soft shadow for product cards.
- Avoid heavy black shadows, harsh outlines, and excessive glassmorphism.
- Make hover elevation small and fast. The card should not jump dramatically.

### 3.6 Borders

- Standard border: `1px solid #E3E9E5`.
- Quiet divider: `1px solid rgba(17, 27, 22, 0.08)`.
- Dark-surface divider: `1px solid rgba(255, 255, 255, 0.14)`.
- Use borders to define form controls and data-table rows, not to outline every block.
- Focus states must be clear and visible, not merely a subtle color change.

### 3.7 Motion

Use motion sparingly to communicate interaction.

- Standard transition: 160–220 ms.
- Easing: `cubic-bezier(0.2, 0.7, 0.2, 1)` or a similarly calm ease-out.
- Button hover: slight color and shadow change; no oversized bounce.
- Card hover: tiny elevation or 1–2 px lift at most.
- Menus and dialogs: short fade/translate transitions.
- Respect `prefers-reduced-motion`.
- Never animate essential content in a way that delays access or makes a dashboard distracting.

---

## 4. Layout system

### 4.1 Main container

For desktop web pages, use a centered container with a maximum width of approximately 1160–1280 px, adjusted to the content type.

Suggested behavior:

- Wide marketing layout: max-width 1240 px.
- Product dashboard: max-width 1440 px or full width with consistent internal gutters.
- Editorial article: reading column 680–780 px, with optional side rail.
- Authentication: narrow focused panel, typically 400–480 px.
- Data-dense work area: use flexible width and a 12-column layout rather than an artificially narrow centered page.

Use responsive side gutters:

- Large desktop: 40–56 px.
- Laptop: 28–40 px.
- Tablet: 24 px.
- Mobile: 16–20 px.

### 4.2 Grid

Use a 12-column grid for desktop composition when it helps. Use 8 or 4 columns at narrower breakpoints.

Typical gaps:

- Desktop card grid: 20–24 px.
- Tablet card grid: 16–20 px.
- Mobile stacked layout: 12–16 px.

Align section headings, section body, and grid edges to the same container. Avoid slightly different widths from section to section unless the composition explicitly calls for an inset or full-bleed band.

### 4.3 Section rhythm

The reference uses a distinctive alternating rhythm:

1. Dark-green hero.
2. White category / discovery section.
3. Dark-green promotional band.
4. White product discovery section.
5. Dark-green process band.
6. White local discovery section.
7. Dark-green CTA.
8. Light footer.

Treat this as a useful pattern, not a required template. For other page types, maintain a purposeful alternation of light and dark regions to create hierarchy. Do not alternate backgrounds mechanically after every section.

### 4.4 Vertical rhythm

- Marketing section top/bottom padding: 48–80 px desktop.
- Standard content section: 40–64 px desktop.
- Dashboard sections: 24–40 px depending on density.
- Mobile section padding: 28–44 px.
- Keep section-heading-to-content spacing consistent, typically 20–28 px.

### 4.5 Responsive breakpoints

Use the framework's existing breakpoint system where present. Otherwise, a reasonable default is:

- Small mobile: below 390 px.
- Mobile: 390–767 px.
- Tablet: 768–1023 px.
- Desktop: 1024–1279 px.
- Wide desktop: 1280 px and above.

Do not design only for these exact widths. Test fluid behavior between them.

---

## 5. Signature visual patterns

### 5.1 Hero / top-of-page composition

The reference hero is a dark-green, high-impact region with a compact navigation bar and a split composition.

**Desktop pattern**

- Dark forest-green full-width region.
- Centered inner container.
- Compact top navigation with logo at left, links in the middle, and account / primary action at right.
- Main hero content below the navigation.
- Copy and primary task on the left; illustrative/product imagery on the right.
- A small pill or eyebrow above the headline.
- One high-contrast headline, ideally 1–3 lines.
- One concise supporting paragraph.
- Primary lime CTA and a secondary outline/quiet action.
- Optional search bar or key field where it is central to the task.
- Trust/benefit row under the primary controls when supported by the product.
- A layered image composition that overlaps slightly but remains readable.

**Composition guidelines**

- Use roughly 44–50% of the hero width for the copy and 50–56% for the visual when a split works.
- Give the headline strong space and avoid collisions with imagery.
- Keep the hero height proportionate. A landing-page hero may be 480–650 px on desktop, but content and viewport should determine it.
- Use subtle gradients from deep forest to a slightly lighter green, not noisy multi-stop gradients.
- Background decoration may include low-opacity circles, thin curved strokes, or abstract lines. Keep these at low contrast and behind content.
- Avoid excessive glow, particles, random blobs, or ornamental decoration that competes with the product visual.

**Mobile hero**

- Stack copy first, then visual or search depending on task priority.
- Reduce headline size to roughly 34–42 px, with a sensible line length.
- Make the primary CTA easy to tap and consider full-width controls.
- Move trust statistics into a compact horizontal scroll or 2-column layout if needed.
- Crop the hero visual intentionally; do not let it become a tiny unreadable desktop collage.

### 5.2 Header and navigation

**Marketing-site header**

- Place the logo at far left.
- Use a concise central navigation list with a limited number of top-level items.
- Place account/login and one dominant action at right.
- On dark hero backgrounds, use a subtle lighter-green/translucent capsule or a restrained transparent header.
- Header height should usually be 56–72 px.
- Keep the logo and primary action vertically aligned.
- Use a dropdown indicator only when a real menu exists.

**Application header**

- Keep global product navigation clear.
- Include search, notifications, profile, and workspace controls only when required.
- Use a white surface or very pale green-tinted background with subtle border.
- Do not put marketing links inside an authenticated app shell.

**Mobile navigation**

- Use a real, accessible menu pattern.
- Keep the most important action visible when possible.
- Do not compress all desktop links into a tiny row.
- Consider a bottom navigation bar only for products where users repeatedly navigate between a small set of core areas.

### 5.3 Category and feature shortcuts

The reference uses a row of circular image/icon treatments with labels.

Use this pattern when the content consists of a small set of peer destinations or categories.

- Keep icon/image circles identical in diameter within a row.
- Use a pale neutral or green background behind simple icons.
- Use consistent icon stroke weight and internal scale.
- Place short labels below the icon.
- Use even horizontal spacing and clear hover/focus states.
- If there are many categories, use a grid or an explicit “View all” destination instead of overcrowding.
- Use meaningful pictures for product categories where they improve recognition; use icons for abstract navigation categories.

Do not use circular tiles for every type of dashboard navigation. A sidebar or compact icon-label list may be better for operational apps.

### 5.4 Product / content cards

The reference uses a consistent image-first card with clear metadata and a strong price.

**Card anatomy**

1. Image region with a consistent aspect ratio.
2. Optional small badge in a corner.
3. Optional favorite/save control.
4. Primary title.
5. Secondary descriptor or condition.
6. Strong price / key metric / content descriptor.
7. Location, author, date, category, or other metadata row.

**Visual behavior**

- Use a white surface, thin neutral border, and subtle shadow.
- Use 12–16 px radius for standard cards.
- Use image aspect ratio around 4:3 or 3:2 depending on source composition.
- Crop consistently with `object-fit: cover`; position the image to preserve the relevant subject.
- Keep content padding around 12–16 px for compact cards and 16–20 px for larger cards.
- Titles should be readable and clamp to 1–2 lines only where truncation is safe.
- Show important information before low-priority metadata.
- Align prices, statuses, and repeated labels consistently across the grid.
- Hover should create subtle elevation or border contrast, not an exaggerated animation.

**Card variants**

- Product card.
- Article card.
- Feature card.
- KPI card.
- Testimonial card.
- User / seller card.
- Integration card.
- Dashboard summary panel.

Keep the same visual family but change internal structure to suit the content. A KPI card should not pretend to be a product card.

### 5.5 Promotional / feature banners

The reference uses rounded dark-green banners to make important messages stand out.

- Use for high-value promotions, feature explanation, upgrade prompts, app-download sections, or a key workflow.
- Keep one message and one main action per banner.
- Use a short, bold headline and concise supporting copy.
- If using a visual, make it large enough to read and relevant to the benefit.
- Place supporting benefit bullets/icons in a small, consistent group.
- Use lime for the button or a limited number of feature icons.
- Use a 20–28 px radius and comfortable internal padding.
- Avoid putting several unrelated messages inside one banner.

### 5.6 Workflow / “How it works” sequence

Use a simple horizontal sequence for processes with 3–5 clear steps.

- Number or label each step.
- Use the same icon container size for all steps.
- Make the direction/order obvious with a connector line or spacing.
- Keep each step label short.
- On mobile, turn the sequence into a vertical stepper or horizontally scrollable sequence with readable labels.
- Do not use a 4-step process if the actual product has a different process. Use the real source flow.

### 5.7 CTA sections

A final CTA should be visually strong but not overpower the rest of the page.

- Use a dark-green rounded band.
- Put the primary message on the left and action(s) on the right on desktop.
- Stack on mobile.
- Use one primary lime action and at most one secondary action.
- Keep the language direct and benefit-led.

### 5.8 Footer

The reference footer is light, multi-column, practical, and brand-led.

Recommended anatomy:

- Brand/logo and concise positioning statement.
- 2–4 columns of grouped navigation links.
- Support / legal links where relevant.
- Newsletter or contact element only if it has a real purpose.
- App badges only if an app exists.
- Social links only for active accounts.
- A bottom divider and copyright / policy row.

Keep link groups aligned, headings consistent, and links easy to scan. On mobile, stack columns with clear grouping; use accordions only if the footer becomes excessively long.

---

## 6. Component specification

Use a small, reusable component vocabulary. Components should share design tokens and behavior.

### 6.1 Buttons

**Primary**

- Lime fill, dark-green or near-black text.
- Medium-to-semibold label weight.
- Rounded pill or 12–16 px radius depending on component family.
- Comfortable horizontal padding, usually 18–24 px.
- Minimum touch target 44 × 44 px.
- Clear hover, focus, active, loading, and disabled states.

**Secondary**

- White or transparent fill.
- Forest-green border/text on light backgrounds, white border/text on dark backgrounds.
- Same height and radius as the primary action in a button group.

**Tertiary / text**

- Minimal surface, strong label contrast.
- Use for low-priority navigation or inline actions.

**Destructive**

- Use a clear red semantic treatment. Do not disguise destructive actions as the standard lime CTA.

Button rules:

- Use verbs: “Create account”, “Save changes”, “Post a listing”, “Browse products”.
- Avoid vague labels such as “Continue” when a more specific label is possible.
- Do not use a button for navigation if a link is the correct semantic element.
- Do not make buttons look clickable when no action exists.
- Avoid icon-only buttons unless the icon is unambiguous; provide accessible names and tooltips as appropriate.

### 6.2 Inputs and form fields

- Use a visible label above the field.
- Use concise placeholder text only as an example, never as the only label.
- Default height: approximately 44–52 px.
- White fill on light pages; a subtle pale neutral fill may be used for grouped search controls.
- Use 10–14 px radius.
- Provide helper, error, success, disabled, and focus states.
- Pair validation messages with the relevant field.
- Use correct field types and autocomplete semantics.
- Group logically related inputs.
- Avoid oversized form fields in data-dense dashboards.

### 6.3 Search bars

When search is a primary task, treat it as a prominent component rather than an ordinary input.

- Keep search field height around 48–56 px.
- Place location/category selectors inside only when useful.
- Use a clear search icon and a distinct submit action.
- Make the placeholder specific to the content being searched.
- On mobile, allow a full-width input and a separate button or a compact integrated action.
- Show suggestions, recent searches, loading, empty, and error states when relevant.

### 6.4 Badges and chips

- Use pill shape.
- Use low-height padding and clear text.
- Default to neutral or pale green backgrounds.
- Reserve saturated lime for a highly important status or promotional marker.
- Use semantic colors for status (success, warning, danger, information), not decorative variety.
- Avoid too many badges on one card.

### 6.5 Icons

- Prefer one icon library and a consistent stroke style.
- Use simple line icons for navigation and controls.
- Use filled or duotone icon containers sparingly for feature highlights.
- Keep icon sizes consistent: 16 px inline, 18–20 px control, 22–24 px feature, 28–36 px illustration.
- Align icons optically with text, not merely by bounding-box center.
- Do not mix emoji, outline icons, 3D icons, and filled icons randomly.
- Always give icon-only controls an accessible name.

### 6.6 Tables and data grids

For dashboard and admin experiences:

- Use a clear header row and aligned columns.
- Use subtle horizontal dividers instead of a heavy grid of boxes.
- Keep row heights comfortable: 48–60 px for typical rows, more for multi-line content.
- Use tabular numerals for metrics and monetary values.
- Align numeric columns consistently, often right-aligned.
- Use restrained status pills.
- Support loading, empty, filtered-empty, pagination, and row-action states.
- Make sorting state visible.
- Keep table toolbars and filters aligned to the same grid.
- Use responsive overflow or an alternate stacked-card view on small screens; do not squeeze 10 columns into a 375 px viewport.

### 6.7 Charts and analytics

- Keep chart backgrounds simple and neutral.
- Use forest green as the primary data series and lime for a selected/highlighted series.
- Use a restrained secondary palette only when multiple series require distinction.
- Label axes clearly and show units.
- Avoid 3D charts, unnecessary gradients, and decorative gauges.
- Provide data context: time range, total, comparison, and source when available.
- Ensure chart information is not conveyed by color alone.
- Provide an accessible summary or table where feasible.

### 6.8 Navigation sidebars

- Use a calm white or very pale green surface.
- Group navigation items by purpose.
- Use a pale green active background with a forest-green label and icon.
- Avoid highlighting every item.
- Keep a stable width, usually 224–280 px for desktop apps.
- Allow collapse only if the content area benefits and the collapsed state remains understandable.
- On smaller screens, convert to drawer or top/bottom navigation as appropriate.

### 6.9 Dialogs, drawers, and popovers

- Use white surfaces, 16–24 px radius, and soft shadow.
- Use clear titles and concise descriptions.
- Make close/dismiss behavior obvious.
- Keep primary and secondary actions in consistent positions.
- Use a backdrop with sufficient contrast but do not make it excessively dark.
- Handle escape key, focus trapping, return focus, and scroll locking.
- Prefer drawers for contextual side workflows and dialogs for short focused decisions.

### 6.10 Notifications and feedback

- Toasts should be short-lived and non-blocking for low-risk feedback.
- Persistent errors should appear near the affected content.
- Success should be clear but restrained.
- Use the same semantic status system across the app.
- Never rely on a transient toast for critical irreversible outcomes.

---

## 7. Page archetypes and how to apply the system

The following are adaptation guides. Use the same design tokens, but choose the information architecture and components appropriate to each page.

### 7.1 Marketing homepage / landing page

Recommended structure:

1. Header with logo, primary navigation, login, and CTA.
2. Hero with one clear value proposition and prominent visual.
3. Search or primary product action when relevant.
4. Trust/proof row, but only with verified facts.
5. Main benefits or category discovery.
6. Feature / workflow sections.
7. Product screenshots, customer proof, case studies, or examples.
8. Pricing or conversion section if relevant.
9. Final CTA.
10. Footer.

Rules:

- Use a clear narrative from problem to benefit to proof to action.
- Avoid stuffing every feature into the first screen.
- Use alternating light and dark sections intentionally.
- Keep each section's role distinct.
- Use real or clearly illustrative visuals; never invent customer logos or claims.

### 7.2 SaaS product page

Recommended structure:

- Hero explaining the outcome, target user, and key action.
- Product UI screenshot or credible illustration.
- Main use cases.
- Core feature groups.
- Workflow explanation.
- Integrations/security/compliance only when supported.
- Pricing or conversion CTA.

A SaaS page should show the product, not merely generic abstract gradients. Use screenshots that resemble the actual product's components and design system.

### 7.3 SaaS dashboard / admin app

Recommended structure:

- App shell: sidebar + topbar + main content.
- Page heading, contextual description, and primary page action.
- Global filters or date range when relevant.
- KPI summary row.
- Main chart or task-critical workspace.
- Secondary panels: activity, alerts, recent items, or breakdowns.
- Data table or operational list.

Rules:

- Do not use a marketing hero inside an authenticated dashboard.
- Use less decorative green than on a landing page. Keep the background mostly white or neutral.
- Use lime for active actions and selected states.
- Use dark forest green for a compact brand anchor, not necessarily a huge full-width background.
- Prioritize content density, alignment, fast scanning, and persistent navigation.
- Define loading, no-data, partial-data, error, and permission states.

### 7.4 Authentication pages

Authentication should be quiet, focused, and reassuring.

Possible layout:

- A centered white card on a very pale green background, or
- A split-screen layout with the form on one side and a restrained brand illustration/panel on the other.

Include only relevant content:

- Brand mark and a concise heading.
- One sentence explaining the task.
- Email/password or the requested authentication method.
- Password visibility toggle where relevant.
- Remember-me only if supported.
- Forgot-password link.
- Primary submit action.
- Social/SSO sign-in only when supported.
- Terms/privacy links if required.
- Clear error and loading states.

Rules:

- Do not place a full marketing navigation or footer in the form's immediate visual area.
- Keep the form width around 400–480 px on desktop.
- Use a clear field label and readable error text.
- Make the submit button full width when that improves focus.
- For sign-up, show password rules before or during entry, not as a surprise after submission.
- For MFA, recovery, and verification, explain the next action clearly.

### 7.5 Onboarding and setup flows

- Use a clear progress indicator when steps exist.
- Keep each step focused on one decision or small related group.
- Provide back/continue controls.
- Save state where appropriate.
- Explain why sensitive or optional information is requested.
- Use empty-state illustrations only when they help users understand the next task.
- Avoid a long intimidating form when a progressive flow is more usable.

### 7.6 Marketplace home / category / search pages

For a marketplace specifically, the reference's original patterns are especially appropriate.

**Home**
- Brand navigation and location-aware search.
- Clear buy/sell proposition.
- Category discovery.
- Featured or recommended listings.
- Seller conversion section.
- How it works / trust and safety.
- Local or trending discovery.
- Final seller/buyer CTA.

**Category/search results**
- Page title and result count.
- Search query and location context.
- Sort control.
- Filters in a sidebar on desktop or drawer on mobile.
- Product grid with stable card dimensions.
- Pagination or infinite scrolling with clear loading state.
- Empty and no-match states.

**Product detail**
- Image gallery.
- Title, price, condition, location, and listed date.
- Seller information and trust signals.
- Contact/message or purchase action.
- Description and specifications.
- Delivery/collection details only if known.
- Related products.

Marketplace rules:
- Price should be easy to find.
- Condition and location should not be hidden.
- Favorite/save and share controls must have clear accessible labels.
- Do not imply escrow, payment protection, delivery, or verified-seller status unless the product genuinely provides it.

### 7.7 Ecommerce / checkout

- Keep product visuals large and consistent.
- Make price, options, availability, and primary action obvious.
- Use clear hierarchy for delivery, returns, taxes, and fees.
- Break checkout into manageable steps if needed.
- Show order summary persistently on desktop where helpful.
- Do not use distracting promotional banners during high-stakes checkout steps.
- Make errors and validation specific to the field or step.

### 7.8 Blog index and editorial page

**Blog index**
- Strong editorial heading and concise introduction.
- Featured article with large image.
- Category or tag navigation if useful.
- Consistent article cards with image, category, title, excerpt, author/date.
- Pagination or load-more behavior.

**Article page**
- Comfortable reading column around 680–780 px.
- Large title, subtitle, author/date, and hero image.
- Body typography with generous line height.
- Clear H2/H3 hierarchy.
- Optional table of contents or related content rail on wide screens.
- Inline callouts, citations, and media should fit the reading width.
- Do not force product-card shadows and rounded card UI into every article paragraph.

### 7.9 Settings, profile, and billing

- Use a clear page title and explanatory intro.
- Group settings into meaningful sections.
- Use a secondary navigation rail for many categories.
- Align labels and controls consistently.
- Separate destructive actions visually and semantically.
- Confirm irreversible actions.
- In billing, surface plan, renewal, payment method, invoice history, and next action in a clear hierarchy.

### 7.10 Empty, loading, error, and success states

Treat these as first-class screens.

**Empty state**
- Say what is empty.
- Explain why it matters if not obvious.
- Offer the next useful action.
- Use a small illustration/icon only if it adds clarity.

**Loading state**
- Use skeletons that match the shape of the final layout.
- Avoid flashing arbitrary spinners for every section.
- Preserve layout dimensions to reduce visual shift.

**Error state**
- Explain what failed in plain language.
- Offer retry or recovery when possible.
- Keep the user’s entered work safe where feasible.

**Success state**
- Confirm the completed action.
- Explain what happens next.
- Provide a path back to the main task.

---

## 8. Imagery and illustration direction

### 8.1 Overall image style

The reference uses crisp, product-forward imagery with clean lighting and uncluttered compositions. Maintain that standard.

Prefer:

- High-resolution product photography.
- Natural, bright, even lighting.
- Clean backgrounds or believable lifestyle contexts.
- Consistent image treatment within a card grid.
- Human photography that feels authentic and inclusive.
- UI mockups that resemble the actual product.
- Real screenshots when designing an existing product.

Avoid:

- Low-resolution, watermarked, or stretched images.
- A random mix of photography, flat cartoons, 3D clay icons, and unrelated stock photos.
- Overly glossy stock imagery that looks disconnected from the product.
- Busy images behind small text.
- Unnecessary illustrations in dense workspaces.
- AI-generated text inside an image when the actual UI text can be rendered as real HTML or native text.

### 8.2 Cropping and aspect ratios

Use a consistent aspect ratio inside each repeated image group:

- Product cards: 4:3 or 3:2.
- Article cards: 16:9 or 3:2.
- Avatar: 1:1.
- Hero visual: use its natural aspect ratio and crop intentionally.
- App screenshot: preserve the product screen's proportion.
- Logo: preserve original aspect ratio and clear space.

Use `object-fit: cover` for photographic card images and `contain` for isolated product renders that must remain fully visible.

### 8.3 Image hierarchy

A page should have one or two dominant visuals, then smaller supporting imagery. Avoid making every image equally large or equally saturated.

### 8.4 Asset handling

- Prefer user-supplied images and logos.
- If using remote imagery, verify that the URL is valid and stable.
- Do not embed images as CSS backgrounds when they should be semantic content.
- Add meaningful alt text for informative images and empty alt for decorative images.
- Avoid relying on generated image content for precise labels, numbers, UI copy, or logos.

---

## 9. Content and UX writing

Visual quality depends on copy quality.

### 9.1 Headlines

- State a concrete benefit or job-to-be-done.
- Use natural, confident language.
- Keep the headline short enough to be understood immediately.
- Emphasize only one phrase with lime on dark surfaces, if emphasis is useful.

### 9.2 Supporting text

- Explain what the product does and who it helps.
- Prefer specific over abstract claims.
- Keep hero supporting copy to one or two short sentences.
- Avoid generic phrases such as “revolutionize your experience” unless the user explicitly wants that tone.

### 9.3 Button labels

Use clear verbs and describe the result. Examples:

- “Create your account”
- “Explore features”
- “View all listings”
- “Save changes”
- “Download the app”
- “Post a product”

### 9.4 Data integrity

- Do not fabricate ratings, reviews, customer counts, revenue, conversion rates, security certifications, or performance metrics.
- When placeholder data is explicitly acceptable, label it as sample/demo data where necessary.
- Preserve currency, date formats, units, and names from the source.
- Make all sample content internally consistent.

---

## 10. Accessibility and inclusive design

Accessibility is part of visual quality, not a separate polish step.

Minimum requirements:

- Semantic HTML landmarks and correct heading order.
- Keyboard-operable navigation and controls.
- Visible focus indicators.
- Sufficient color contrast for text and controls.
- Labels associated with all form fields.
- Accessible names for icon buttons.
- Useful alt text for informative images.
- No information conveyed by color alone.
- Error messages connected to the relevant field.
- Dialogs with correct focus management.
- Touch targets ideally at least 44 × 44 px.
- Respect reduced-motion preferences.
- Do not use tiny low-contrast metadata as the only source of important information.

Check contrast for text on lime and green surfaces. The lime accent is primarily a background for dark text or an icon, not a text color on white.

---

## 11. Responsive behavior

Responsive design is a change in composition, not merely a reduction in dimensions.

### 11.1 Desktop

- Use split hero layouts where appropriate.
- Use 3–4 columns for standard cards if card content remains readable.
- Use a 12-column grid for complex pages.
- Keep key content aligned to the main container.
- Use sidebars and secondary rails only when they help navigation or scanning.

### 11.2 Tablet

- Reduce columns and grid gaps.
- Allow hero copy and imagery to rebalance to 55/45 or stack if needed.
- Collapse secondary navigation items where appropriate.
- Keep controls large enough to tap.
- Avoid cramped three-column forms.

### 11.3 Mobile

- Stack primary content in a sensible reading order.
- Use a single-column card grid for most content; a compact two-column grid is acceptable only when each card remains legible.
- Make search and forms full width.
- Simplify navigation into a menu, drawer, or appropriate bottom navigation.
- Convert desktop filter sidebars into drawers or sheets.
- Turn horizontal process diagrams into vertical steps or swipeable sequences.
- Make CTA groups stack when they would otherwise become too narrow.
- Reduce decoration behind text.
- Prevent horizontal overflow.
- Preserve the primary task above the fold where feasible, without hiding necessary context.

### 11.4 Responsive QA

At minimum inspect:

- 1440 × 900 desktop.
- 1280 × 800 laptop.
- 1024 × 768 tablet landscape.
- 768 × 1024 tablet portrait.
- 390 × 844 mobile.
- 360 × 800 small mobile.

Also check at a narrow width around 320 px if the product must support older or compact devices.

---

## 12. Frontend implementation standards

This skill is intended to guide either design generation or actual frontend implementation. When code is requested, follow these standards.

### 12.1 Work with the existing stack

- Inspect the repository, existing app, framework, routing, package manager, component library, and established conventions before changing anything.
- Do not replace the project's stack just to match a preferred implementation style.
- Reuse existing components and tokens where they are sound.
- Do not overwrite working functionality with a static visual mock.

### 12.2 Component architecture

- Build reusable components for repeated patterns: button, input, badge, card, navigation, section heading, modal, dropdown, tabs, table, and page shell.
- Keep components focused and composable.
- Avoid monolithic page components containing all markup and logic.
- Avoid premature abstraction for one-off marketing compositions.
- Keep styling tokens centralized.
- Use clear names based on semantic purpose rather than appearance alone.

### 12.3 CSS and styling

- Prefer CSS variables or the project's token system for design tokens.
- Use a consistent spacing and type scale.
- Keep breakpoints centralized.
- Avoid scattered magic numbers where a token applies.
- Use Grid and Flexbox for layout rather than absolute positioning for the whole page.
- Use absolute positioning only for intentional layered composition, overlays, and decorative elements.
- Ensure content can grow without overlap.
- Avoid fixed heights for text containers unless the design genuinely requires them.
- Use `min-width: 0` in grid/flex children where overflow is possible.
- Use `max-width` and fluid sizing to prevent oversized text and imagery.

### 12.4 Functional implementation

- Navigation should navigate.
- Buttons should perform their described action.
- Forms should validate and provide feedback.
- Filters and search should affect the content when functionality is requested.
- Tabs should switch content or state.
- Menus should open and close accessibly.
- Favorites, pagination, sort controls, and calls to action should not be decorative placeholders in a functional build.
- If backend integration is unavailable, provide a clear and honest demo behavior rather than pretending data was persisted.

### 12.5 Performance

- Optimize image dimensions and formats.
- Lazy-load below-the-fold images where appropriate.
- Avoid loading large animation libraries for simple transitions.
- Prevent layout shifts by reserving image and content dimensions.
- Avoid unnecessary re-renders in large data grids.
- Use accessible loading indicators and preserve context while loading.

### 12.6 SEO and metadata for public pages

When implementing public websites:

- Use semantic title and description metadata.
- Ensure heading hierarchy communicates page structure.
- Use descriptive link labels.
- Use descriptive alt text.
- Add structured data only when its data is accurate and supported.
- Make the page content accessible to search engines without relying exclusively on client-side effects.

---

## 13. Design workflow: from raw input to finished interface

Follow this sequence every time. Do not skip directly from a vague prompt to styling.

### Step 1 — Parse the brief

Extract:

- Product name and category.
- Target audience.
- Main user problem/job-to-be-done.
- Page type(s).
- Primary conversion or user action.
- Required content and features.
- Source data and terminology.
- Brand assets, logo, colors, fonts, and imagery.
- Technical stack and constraints.
- Target viewport(s) and output format.

Separate confirmed facts from assumptions. Never turn assumptions into product claims.

### Step 2 — Identify the page's job

Write one sentence describing the main job of the page. Examples:

- “Help a visitor understand the value of the product and create an account.”
- “Help an analyst identify unusual changes in the last 30 days.”
- “Help a buyer find and contact a seller for a relevant item.”
- “Help a user reset access to their account securely.”

If the page does not have a clear job, clarify the information hierarchy before proceeding.

### Step 3 — Define the information architecture

Group the content into:

- Primary content.
- Supporting content.
- Actions.
- Metadata.
- Optional or secondary content.
- Trust, privacy, or safety information.

Create the section order or component hierarchy based on user priorities—not on an arbitrary template.

### Step 4 — Select a page archetype

Choose one or combine a small number of patterns from Section 7. Do not force every page into the marketing-homepage structure.

### Step 5 — Apply design tokens

Choose the base color, typography, spacing, radius, elevation, and container rules. Use the default palette unless a supplied brand system overrides it. Preserve the forest/lime/neutral relationship when the Orindal-inspired theme is desired.

### Step 6 — Design the large layout first

Plan:

- Header/app shell.
- Main content width.
- Section hierarchy.
- Grid and column proportions.
- Dominant visual(s).
- Main CTA placement.
- Light/dark section rhythm.

Do not begin with micro-details such as icon size or tiny shadows.

### Step 7 — Design components and states

For every interactive component define:

- Default state.
- Hover state.
- Focus state.
- Active/selected state.
- Disabled state.
- Loading state where applicable.
- Error and success states where applicable.

For every data-driven section define:

- Populated state.
- Empty state.
- Loading state.
- Error state.
- Permission/no-access state where applicable.

### Step 8 — Add content and imagery

Use supplied data and assets. Fit copy to layout without deleting important source information. Select or generate visuals that directly support the page's task. Do not use image text for content that should be real interface text.

### Step 9 — Implement responsively

Build desktop, tablet, and mobile behavior. Check ordering, stacking, overflow, typography scaling, and tap targets.

### Step 10 — Render and inspect

When browser or screenshot tooling is available:

1. Run the app.
2. Render the requested route at the specified viewport.
3. Compare the render against the design intent/reference.
4. Inspect alignment, spacing, type scale, colors, image crops, radii, shadows, and overall hierarchy.
5. Test interaction paths.
6. Test responsive states.
7. Fix the highest-impact issues first.
8. Render again after changes.

### Step 11 — Perform visual QA

Use the checklist in Section 14. A page is not finished merely because it compiles.

### Step 12 — Deliver clearly

Summarize:

- What was built.
- Which routes/pages are included.
- Which interactions work.
- Any assumptions or placeholder data.
- Any limitations or remaining tasks.

Do not claim a feature works if it is only visually represented.

---

## 14. Pixel-accuracy and visual QA protocol

“Pixel-perfect” is a measurable implementation goal, not a synonym for “looks nice.” Aim for close visual fidelity to the target design at the target viewport, while retaining responsive and accessible behavior.

### 14.1 Reference matching checklist

When a reference screenshot is supplied, compare in this order:

1. Overall page silhouette and major section heights.
2. Container width and left/right alignment.
3. Header and hero dimensions.
4. Main column proportions and grid structure.
5. Typography family, scale, weight, line breaks, and line height.
6. Color values and contrast relationships.
7. Image dimensions, crops, and positions.
8. Component sizes, paddings, and gaps.
9. Border widths, radii, and shadows.
10. Icons, badges, and small details.

Do not spend time tuning a 1 px border while the hero is 120 px too tall.

### 14.2 Comparison method

If screenshot comparison tools are available:

- Use the same viewport, device scale factor, and browser where possible.
- Capture the same scroll position and page state.
- Use an overlay or difference view to detect shifted edges and mismatched regions.
- Check top, middle, and bottom sections on long pages.
- Repeat after each significant layout adjustment.

If tools are not available, inspect the rendered UI manually at the target sizes and be transparent that it has not been image-diff verified.

### 14.3 Highest-impact visual errors

Fix these first:

- Wrong section order or missing sections.
- Wrong page/container width.
- Broken or unbalanced hero.
- Inconsistent alignment.
- Incorrect typography scale or unexpected wrapping.
- Inconsistent card dimensions.
- Incorrect image crops or missing assets.
- Poor mobile stacking or overflow.
- Low contrast or illegible text.
- Misleading controls or nonfunctional actions.

### 14.4 Long-page quality checks

For long marketing pages, inspect the whole document from top to bottom:

- The page should have a coherent visual rhythm.
- Sections should not feel copy-pasted.
- Background alternation should support the story.
- Repeated grids should use consistent card widths and gaps.
- Full-width banners should align with surrounding content intentionally.
- Footer columns should line up and remain readable.
- Avoid large blank gaps or accidental overlap between sections.

### 14.5 Final acceptance criteria

The page is ready when:

- The intended user can identify what the page does quickly.
- The primary action is obvious.
- Content hierarchy is clear.
- Major layout proportions match the target direction.
- Typography is consistent and readable.
- Colors and component treatments are consistent.
- Images are relevant and correctly cropped.
- Interactions behave as expected.
- Mobile and tablet layouts are usable.
- Empty, loading, error, and success states are considered where applicable.
- No obvious alignment, overflow, truncation, or contrast defects remain.

---

## 15. Common mistakes to avoid

Do not:

- Turn every page into a long marketing landing page.
- Use a large dark-green background for every dashboard screen.
- Use lime on every button, icon, badge, border, and heading.
- Put every section inside a rounded card.
- Use arbitrary glassmorphism, neon glow, blur, gradients, or floating blobs.
- Use excessive border radii without a component system.
- Mix unrelated icon families and illustration styles.
- Use tiny text to fit too much content.
- Add fake reviews, customer counts, marketplace listings, security claims, or analytics.
- Use placeholder copy such as “Lorem ipsum” in the final visual unless explicitly requested.
- Use low-quality or mismatched imagery.
- Use fixed positioning for the main page layout.
- Create desktop-only pages.
- Hide field labels inside placeholders.
- Use color alone for state or validation.
- Make cards or buttons appear interactive when they are not.
- Ignore focus, keyboard navigation, and reduced-motion preferences.
- Stop after the first render when screenshot inspection is possible.
- Claim pixel-perfect accuracy without checking the rendered output.

---

## 16. Quality rubric

Score each dimension from 1 to 5 before delivery.

| Dimension | 1 — Poor | 3 — Acceptable | 5 — Excellent |
|---|---|---|---|
| Visual hierarchy | No clear focal point | Main content is understandable | Immediate clarity, strong but calm hierarchy |
| Design consistency | Components feel unrelated | Mostly consistent | Tokens and patterns feel unified throughout |
| Layout | Crowded or misaligned | Usable structure | Balanced, intentional, precise alignment |
| Typography | Hard to scan | Readable | Excellent scale, line breaks, weight, and rhythm |
| Color | Inconsistent or low contrast | Mostly coherent | Restrained, accessible, brand-consistent |
| Imagery | Irrelevant or poor quality | Acceptable assets | Purposeful, cohesive, correctly cropped visuals |
| UX | Actions are unclear | Main task works | Flows feel intuitive and states are complete |
| Responsiveness | Breaks on smaller screens | Usable with minor issues | Deliberately composed at every target size |
| Accessibility | Major barriers | Basic accessibility | Strong keyboard, contrast, labels, semantics, and feedback |
| Implementation | Fragile or static | Functional baseline | Reusable, maintainable, performant, and tested |

Target an average of 4 or higher, with no score below 3 for usability, accessibility, responsiveness, or functional correctness.

---

## 17. Ready-to-use agent instructions

When this file is loaded into an AI coding or design agent, follow this operating instruction:

> Use the Orindal-Inspired Universal UI Design Skill as the design-system source of truth. First inspect the supplied brief, assets, existing codebase, and required output. Extract the page's actual job and information architecture before choosing a layout. Apply the forest-green, lime, white, and neutral visual language through consistent tokens, modern sans-serif typography, disciplined spacing, soft rounded surfaces, subtle elevation, purposeful imagery, and clear hierarchy. Adapt the layout to the page type instead of reusing one homepage template. Preserve source content and do not invent claims or data. Build accessible, responsive, functional interactions when code is requested. Design all important states. Render at the target viewport, inspect the result, fix the largest visual differences first, and repeat until the result meets the QA checklist. Be explicit about assumptions and do not claim pixel-perfect verification unless the rendered page has actually been checked.

### 17.1 If the user asks for a new page

1. Identify the page archetype.
2. Extract the required sections and fields.
3. Design the content hierarchy.
4. Reuse the visual tokens and components.
5. Make the page responsive.
6. Check all relevant states.
7. Render and inspect if possible.

### 17.2 If the user asks to redesign an existing page

1. Inspect the current page and preserve its functional behavior.
2. Identify what content and interactions must remain.
3. Map existing components to this skill's component system.
4. Improve hierarchy, spacing, typography, color, image quality, and responsiveness.
5. Avoid changing business logic unless explicitly requested.
6. Compare the before/after behavior and visual result.

### 17.3 If the user provides raw data only

1. Determine the likely user and task from the data and prompt.
2. Organize the data into meaningful entities, groups, and actions.
3. Choose the most appropriate page archetype.
4. Use representative data only where a visual example is needed.
5. Label sample or inferred data honestly.
6. Never fabricate important facts to make a page look full.

### 17.4 If the user provides only a screenshot

1. Inspect the screenshot's layout, style, dimensions, and visual hierarchy.
2. Distinguish content that must be preserved from decorative styling.
3. Identify visible controls and infer behavior only when it is obvious; label uncertain behavior as an assumption.
4. Recreate the structure with responsive layout rules rather than absolute-positioning the entire page.
5. Use the screenshot as a visual target, but do not reproduce inaccessible or nonfunctional design defects.
6. Compare the rendered output at the same viewport if tools are available.

---

## 18. Suggested CSS variable foundation

Use this as a starting point when creating a new web frontend. Adapt variable naming to the project's conventions.

```css
:root {
  /* Brand colors */
  --color-forest-950: #032d23;
  --color-forest-900: #063b2d;
  --color-forest-850: #084735;
  --color-forest-800: #0b523c;
  --color-lime-500: #8aed4f;
  --color-lime-600: #75da3e;
  --color-lime-100: #e8f9e6;

  /* Neutrals */
  --color-white: #ffffff;
  --color-neutral-50: #f8faf8;
  --color-neutral-100: #f0f3f1;
  --color-neutral-200: #e3e9e5;
  --color-neutral-300: #d1dad4;
  --color-neutral-500: #78847d;
  --color-neutral-600: #5e6b63;
  --color-neutral-700: #3c4942;
  --color-neutral-900: #111b16;

  /* Semantic colors */
  --color-success: #23834b;
  --color-warning: #b7791f;
  --color-danger: #c2413b;
  --color-info: #3177a8;

  /* Typography */
  --font-sans: "Manrope", "Inter", "DM Sans", system-ui, sans-serif;
  --font-size-xs: 0.75rem;
  --font-size-sm: 0.875rem;
  --font-size-md: 1rem;
  --font-size-lg: 1.125rem;
  --font-size-xl: 1.25rem;
  --font-size-2xl: 1.5rem;
  --font-size-3xl: 1.875rem;
  --font-size-4xl: 2.5rem;

  /* Spacing: 4px base */
  --space-1: 0.25rem;
  --space-2: 0.5rem;
  --space-3: 0.75rem;
  --space-4: 1rem;
  --space-5: 1.25rem;
  --space-6: 1.5rem;
  --space-8: 2rem;
  --space-10: 2.5rem;
  --space-12: 3rem;
  --space-16: 4rem;
  --space-20: 5rem;

  /* Shape */
  --radius-sm: 8px;
  --radius-md: 12px;
  --radius-lg: 16px;
  --radius-xl: 20px;
  --radius-2xl: 24px;
  --radius-3xl: 30px;
  --radius-pill: 999px;

  /* Elevation */
  --shadow-xs: 0 1px 2px rgba(5, 35, 24, 0.05);
  --shadow-sm: 0 3px 10px rgba(5, 35, 24, 0.06);
  --shadow-md: 0 8px 24px rgba(5, 35, 24, 0.08);
  --shadow-lg: 0 14px 36px rgba(5, 35, 24, 0.12);
  --shadow-focus: 0 0 0 3px rgba(138, 237, 79, 0.28);

  /* Layout */
  --container-width: 1240px;
  --page-gutter: 32px;
  --section-space: 64px;

  /* Motion */
  --motion-fast: 160ms;
  --motion-standard: 200ms;
  --motion-ease: cubic-bezier(0.2, 0.7, 0.2, 1);
}

*,
*::before,
*::after {
  box-sizing: border-box;
}

html {
  font-family: var(--font-sans);
  color: var(--color-neutral-900);
  background: var(--color-white);
  text-rendering: optimizeLegibility;
  -webkit-font-smoothing: antialiased;
}

body {
  margin: 0;
  min-width: 320px;
}

.container {
  width: min(100% - (2 * var(--page-gutter)), var(--container-width));
  margin-inline: auto;
}

:focus-visible {
  outline: 2px solid var(--color-lime-600);
  outline-offset: 3px;
  box-shadow: var(--shadow-focus);
}

@media (max-width: 767px) {
  :root {
    --page-gutter: 18px;
    --section-space: 40px;
  }
}

@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    scroll-behavior: auto !important;
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}
```

---

## 19. Suggested reusable component checklist

Before calling a design system complete, verify that it has a coherent treatment for:

- [ ] Brand logo and wordmark.
- [ ] Marketing header.
- [ ] App header/topbar.
- [ ] Desktop sidebar.
- [ ] Mobile navigation.
- [ ] Primary, secondary, tertiary, and destructive buttons.
- [ ] Text input, password input, search input, select, checkbox, radio, switch, textarea.
- [ ] Form labels, helper text, validation, and error summary.
- [ ] Badges, status pills, tabs, and chips.
- [ ] Product/content cards.
- [ ] KPI/metric cards.
- [ ] Tables and pagination.
- [ ] Filter and sorting controls.
- [ ] Dropdown menus and command/search menus.
- [ ] Tooltip, popover, modal, and drawer.
- [ ] Toast and inline alert.
- [ ] Empty, loading, error, and success states.
- [ ] Avatar and user/seller summary.
- [ ] Image gallery or media viewer where needed.
- [ ] Chart/visualization styles where needed.
- [ ] Footer for public pages.
- [ ] Responsive behavior for each component family.
- [ ] Focus, keyboard, hover, disabled, and selected states.

---

## 20. Final design north star

The Orindal reference succeeds because it balances several forces:

- Dark green gives the brand confidence and a recognizable anchor.
- Lime gives actions energy and direction.
- White space keeps the page open and readable.
- Rounded surfaces make the experience approachable.
- Product imagery makes the interface tangible.
- Strong headings make each section easy to understand.
- Repeated card and button patterns make the page coherent.
- Alternating section treatments create rhythm without visual chaos.
- Clear calls to action help users move forward.

Carry those principles into every page, but let the page's purpose determine its structure. A great dashboard should feel like the same design family as a great landing page without looking like a landing page. A great authentication screen should feel trustworthy and quiet. A great blog should feel editorial and readable. A great marketplace should feel discoverable and transactional.

**The standard is not “make everything look like the reference screenshot.” The standard is “make every interface feel like it belongs to the same thoughtful, premium, green-and-lime design system while being exactly right for its users and task.”**
