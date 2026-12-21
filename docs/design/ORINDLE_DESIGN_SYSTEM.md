# ORINDLE Design System

Operational implementation of the supplied **Orindal-Inspired Universal UI Design Skill**. The full source is preserved verbatim at [`ORINDAL_DESIGN_SKILL_SOURCE.md`](./ORINDAL_DESIGN_SKILL_SOURCE.md); that skill governs this system. Brand: **ORINDLE**. Brand line: **Buy. Sell. Simplified.** This document operationalizes the source without changing its visual DNA.

## Foundations

### Color tokens
| Token | Value | Use |
|---|---|---|
| Forest 950 | `#032D23` | Hero and deepest dark panels |
| Forest 900 | `#063B2D` | Header and primary dark surfaces |
| Forest 850 | `#084735` | Secondary dark panels and interactive treatments |
| Forest 800 | `#0B523C` | Supporting accents |
| Lime 500 | `#8AED4F` | Selective primary action and highlight |
| Lime 600 | `#75DA3E` | Hover/pressed action |
| Lime 100 | `#E8F9E6` | Soft selected/action surface |
| White | `#FFFFFF` | Content surface |
| Neutral 50 | `#F8FAF8` | Main page background |
| Neutral 100 | `#F0F3F1` | Quiet sections/disabled surface |
| Neutral 200 | `#E3E9E5` | Borders/dividers |
| Text 900 | `#111B16` | Primary text |
| Text 700 | `#3C4942` | Body text |
| Text 600 | `#5E6B63` | Secondary text |
| Text 500 | `#78847D` | Muted metadata |
| Success | `#23834B` | Positive status with text/icon |
| Warning | `#B7791F` | Caution status with text/icon |
| Danger | `#C2413B` | Error/destructive status with text/icon |
| Info | `#3177A8` | Informational status with text/icon |

Lime must never be small body text on white. On lime use dark forest/text foregrounds. Pair status color with text or an icon. Where exact supplied values do not attain WCAG contrast in a specific pairing, retain the forest/lime identity and use a documented darker semantic foreground or alternate neutral treatment.

### Typography
Primary family: Plus Jakarta Sans (self-hosted variable font), then Inter and a neutral sans-serif fallback. Match the uploaded Orindal homepage reference’s rounded geometric sans; use one family. Use one family. Labels/metadata 12–14px; body 15–17px; H1 40–62px responsive; H2 26–40px; H3 18–22px; long-form 16–18px with generous leading. Headings should be concise and scan-friendly.

### Spacing, layout, shape
4px spacing base; prefer consistent increments. Content max width approximately 1240px. Desktop gutters approximately 32px; mobile 18px. Section rhythm starts around 64px desktop / 40px mobile, tuned to density. Radii 8/12/16/20/24/28–32px and pill. Fine neutral borders; restrained shadows. Transition 160–220ms; honor reduced motion.

## Component rules
- **Public header:** forest surface on interior routes and a translucent inset pill over the homepage hero; original ORINDLE symbol/wordmark; concise category navigation; location/search entry where appropriate; account entry and one sell action. No Help link in the header. At small widths, use an accessible compact navigation.
- **Buttons:** one dominant lime action per region, dark foreground; secondary neutral/outlined/text styles; minimum practical target 44×44px; visible hover/focus/disabled.
- **Forms/search:** visible associated labels, comfortable hit areas, helper/error text adjacent to fields, preserve entered values, explicit loading/result states. Never use placeholder as sole label.
- **Cards:** only meaningful entities; stable hierarchy; white/soft neutral, fine border, rounded corners, restrained elevation. Use the forest/lime process band for multi-step flows; avoid generic grids of feature cards where sequencing matters.
- **Interior page introductions:** reuse the forest hero gradient, rounded geometric typography, restrained ring/light accents and high-contrast breadcrumbs; keep titles/content legible and ensure decorative imagery is clearly not live inventory.
- **Listing cards:** actual listing photo, truthful title/details, price and location/date when supplied; save control accessible. Never use mock inventory.
- **Menus/drawers/dialogs:** viewport-aware, keyboard accessible, clear dismissal, managed focus for modal surfaces.
- **Feedback:** loading skeletons match geometry; calm factual empty/error states and safe recovery; no false success.
- **Icons:** Lucide or supplied assets, consistent stroke; decorative icons hidden from AT; icon-only controls named.

## Page archetypes
- Marketing: airy, one primary job and CTA; only real proof/inventory.
- Discovery/results: search context, a desktop left-side filter rail, sorting beside the results heading, URL-preserved filters, and a recoverable no-results state. At tablet/mobile widths, stack the filter card above results with full-width controls.
- Detail: evaluation information first, direct contact and safety context, factual seller/listing data.
- Editorial: readable measure, semantic outline, genuine author/date/citations only.
- Help/legal: predictable navigation, legible long-form, truthful support/privacy details.

## Authentication and session utility archetype (Stage 2)
- Authentication screens use a focused single-column card, compact ORINDLE brand/back link, and no full public marketing header/footer. Keep the existing forest/lime/neutral palette and Plus Jakarta Sans; avoid generic identity-provider chrome.
- Use clear visible field labels, email/current-password/new-password autocomplete semantics, password-manager and paste support, accessible show/hide controls, native validation and explicit associated errors. Never add arbitrary password complexity, CAPTCHA, or puzzle requirements without a confirmed provider/product policy.
- In frontend-only Stage 2, disclose before interaction that auth is unconnected. Submitting may run local validation only and must state that no request/data change occurred; never fabricate sign-in, account creation, email send, verification, reset, sign-out, permission or session success.
- Keep login, registration and recovery exits obvious. Preserve entered values after recoverable local errors. `next` is a same-origin relative path only; reject absolute/protocol-relative/backslash/malformed destinations. Server integration must revalidate it.
- Callback/error/session surfaces never echo tokens, codes, provider error strings, stack traces, account existence, roles, or permissions. Do not add separate route solely for sign-out/expired/revoked; reuse `/auth/error` safe reason states.
- Account utility and callback pages are `noindex,nofollow` via page metadata; omit them from sitemap. Indexing policy is not access control.
- Supabase SSR, cookie/session lifecycle, provider redirects, email delivery and server authorization are deferred to Prompt 6; no provider SDK or alternate auth path in this stage.

## Authenticated dashboard workspace (Stage 3)
- Preserve the public forest/lime/neutral system in a denser operational workspace; do not create a parallel dashboard brand. Use 252px forest sidebar on wide screens, 72px white account topbar, and a 1240px content measure. At 820px and below, sidebar becomes a keyboard-operable disclosure drawer; at 600px and below, panels/forms stack and actions become full-width where useful.
- Shared shell contains account navigation, current-page context, a conspicuous “Preview only” marker and an exit back to the marketplace. Dashboard routes suppress public marketing header/footer while retaining root skip-link and main landmark. The preview marker is not an authentication claim.
- Dashboard tables/cards must show only server-backed records. Unavailable service is explicitly distinct from an authorized empty result; never show invented metric zeros, names, listings, conversations, payment rows, unread counts, or “verified” states. Shell visualizations are not product metrics.
- Listing status labels are Draft, Pending review, Active, Paused, Rejected, Expired and Removed. Free/Premium caps remain informational (10/30 active) until server enforcement; five photos per listing, Free ₹0, Premium ₹499/month remain exact.
- Listing composition has visible fields and safety context but save, publish, upload, billing, cancel, account deletion/deactivation, send/reply, and owner actions remain unavailable until secure integration. State the missing capability adjacent to the action; disabled is not success.

## Accessibility and responsive governance
Target WCAG 2.2 AA. Use landmarks, heading sequence, visible focus, keyboard operation, associated labels/errors, accessible names, contrast, non-color status, 44px preferred touch targets (never below applicable WCAG target-size minimum without exception), reduced motion and screen-reader announcements. Design at 1440×900, 1280×800, 1024×768, 768×1024, 390×844 and 360×800. Avoid horizontal overflow, overlap, clipped copy, and desktop shrink-only adaptations.

## Content and trust constraints
Do not invent users, listing counts, reviews, seller verification, local coverage, success states, guarantees or popularity. Premium is exactly ₹499/month and Free is ₹0 with the contract benefits. Buyers browse/contact for free; ORINDLE charges no commission on completed buyer/seller sales. It is website-only: no app badges. Direct transaction; do not imply escrow/payment protection. Use real inventory/content only; absent integration must be represented with truthful empty/loading/error states. Hero artwork must retain an actual transparent alpha channel; category photography is illustrative taxonomy art, never inventory.

## Stage 4 — staff operations workspace

- Admin is a distinct internal operations archetype, not the public marketing site or seller account dashboard. Reuse the same ORINDLE wordmark, Plus Jakarta Sans, forest/lime/white/neutral tokens, radii and focus language. Keep operational density compact, with grouped persistent navigation and readable work queues rather than oversized promotional hero sections.
- Shell: sticky forest topbar; white grouped left rail at wide widths; neutral fluid workspace; clear page title, breadcrumb and access status. At tablet/mobile, use a visible keyboard-operable disclosure nav; content reflows rather than shrinking desktop tables into an unreadable strip.
- State copy distinguishes `loading`, authorized `empty`, `partial`, `unavailable`, `unauthenticated`, `forbidden`, `not found`, stale and conflict. Unavailable service/session is not a zero record count. Show freshness/source only from verified API responses.
- Do not present sample staff, operational totals, green health badges, rows, notifications, message history, approved moderation, subscription/payment/refund outcomes or success. No actual API/session/probe exists in Stage 4.
- All mutation affordances are absent or disabled with a reason. Prompt 6 must implement server authorization, capability scoping, confirmation/reason, idempotency/concurrency, real result feedback and audit before enabling them.
- Financial truth stays exact: no sale commission, Free ₹0, Premium ₹499/month, Premium only following verified payment. A payment provider and subscription lifecycle are not inferred.
- User content, reporter identity, payment references and messages are minimized by default; never expose credentials, provider secrets or unnecessary personal data. Moderation design includes reason, notice, appeal and history proposals, not a claim that policy or enforcement exists.
- Admin metadata is noindex/nofollow/noarchive/nosnippet and routes are absent from public sitemap. Search-engine exclusion is never described as security or authorization.
- Route-specific layout, states, interactions, accessibility, risks and proposed contracts are specified in `docs/design/pages/ADMIN_*.md`; shell spec is `ADMIN_SHELL_DESIGN.md`; integration dependencies are in `PROMPT_6_ADMIN_HANDOFF.md`.
- Accessibility and responsive testing target WCAG 2.2 AA and sizes 1440×900, 1280×800, 1024×768, 768×1024, 390×844, 360×800. These are requirements, not verified conformance; browser/a11y QA remains outstanding.

## Stage 5 — legal, policy and system status surfaces

- Legal routes reuse public ORINDLE typography, forest/lime status treatment and calm reading surfaces. Lead with an explicit unavailability notice when policy facts are missing; do not use placeholder clauses, acceptance checkboxes, cookie toggles, refund controls or decorative shields that suggest an approved policy or verified trust program.
- Long-form legal documents, when later approved, use descriptive headings, meaningful hierarchy, readable line lengths and direct cross-links. Current seven route shells are noindex and absent from sitemap until owner-supplied facts and qualified counsel approve the exact text.
- System/recovery surfaces are concise and state-specific. Distinguish “unknown/unavailable” from confirmed not-found, unauthorized, expired, pending, failed or success. No provider return URL, client state, timeout or static route can prove payment, email delivery, account/session state, service health, listing availability or rate limiting.
- Use neutral status text and safe next actions. Never imply action completion, transaction receipt, policy acceptance, grievance delivery or a guaranteed response. Avoid progress/countdown/timer UI unless sourced from authoritative server data.
- Root error fallback must stay readable without the normal app shell, offer explicit retry/navigation, and omit raw exception, token, provider details and private data.
- Required viewport sizes are 1440×900, 1280×800, 1024×768, 768×1024, 390×844 and 360×800. These are QA acceptance targets only; no Stage 5 browser, responsive or accessibility conformance review is claimed.
- Research limitations, owner facts and legal publication gates are in `DESIGN_RESEARCH_INDEX.md` and `LEGAL_PUBLICATION_BLOCKERS.md`; backend and legal integration dependencies are handed to Prompt 6 in `PROMPT_6_LEGAL_SYSTEM_HANDOFF.md`.
