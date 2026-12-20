# Authentication callback — Page Design Specification

## 1. Route and page archetype
- **Route/slug:** `/auth/callback`
- **Page title:** Authentication callback
- **Archetype:** Provider redirect/callback boundary state
- **Indexability:** Private utility; noindex,nofollow.

## 2. Audience and job-to-be-done
**Audience:** A person returning from a future email verification, password recovery, or other configured provider redirect.

**Primary job:** Provide a safe, non-leaking landing surface; current Stage 2 must not exchange credentials or establish a session.

## 3. User intent and entry points
Only a configured provider redirect should target this path. This implementation ignores query values and shows a generic unavailable state; it does not parse or echo `code`, `token_hash`, `type`, `error`, or `next`.

## 4. Research evidence
| Source URL | Publisher/date | Accessed | Relevant finding | Applied design decision |
|---|---|---|---|---|
| [Usability heuristics](https://www.nngroup.com/articles/ten-usability-heuristics/) | Nielsen Norman Group; reviewed 30 Jan 2024 | Accessed 20 Dec 2026 | System status, familiar language, exits, error prevention and recovery support trust. | Use plain truthful states, preserve recovery context, and keep exits obvious. |
| [WCAG 2.2](https://www.w3.org/TR/WCAG22/) and [Accessible Authentication SC 3.3.8](https://www.w3.org/WAI/WCAG22/Understanding/accessible-authentication-minimum.html) | W3C Recommendation 12 Dec 2024; WAI guidance accessed 20 Dec 2026 | Accessed 20 Dec 2026 | Authentication should support password managers, paste/autofill and alternatives to cognitive tests. | Use labels, autocomplete, paste, keyboard controls and no CAPTCHA/puzzle. |
| [Next.js authentication](https://nextjs.org/docs/app/guides/authentication) and [redirecting](https://nextjs.org/docs/app/guides/redirecting) | Next.js documentation; accessed 20 Dec 2026 | Accessed 20 Dec 2026 | Authentication/session/authorization differ; redirects may accept absolute destinations. | No auth action is added now; future actions validate on server and safe-return paths are same-origin only. |
| [Supabase SSR Auth for Next.js](https://supabase.com/docs/guides/auth/server-side/nextjs) | Supabase documentation; accessed 20 Dec 2026 | Accessed 20 Dec 2026 | SSR auth uses cookie-based sessions and separate browser/server clients. | Provider-neutral frontend only; integration details remain Prompt 6. |
| [Google noindex](https://developers.google.com/search/docs/crawling-indexing/block-indexing) | Google Search Central; accessed 20 Dec 2026 | Accessed 20 Dec 2026 | Page-level noindex is supported; robots.txt alone does not prevent indexing. | Mark account utility routes noindex,nofollow. |

These sources are general guidance; none establishes ORINDLE user outcomes or product-specific auth policy.

## 5. Information architecture and page hierarchy
No marketing chrome; brand/back; H1 and concise inability statement; explicit no-session statement; token safety advice; return-to-login and home actions.

## 6. Layout composition
Centered compact utility panel, same auth shell, one column. Avoid displaying raw URL/query/debug content. On narrow screens links stack in a predictable order.

## 7. Design tokens and component use
Use the existing `ORINDLE_DESIGN_SYSTEM.md` only: forest 950/900/850, lime 500 for one primary CTA with dark foreground, white/neutral 50–200 surfaces, text 900/700/600; Plus Jakarta Sans; 4px spacing base; 8/12/16/20/24px radii; fine neutral borders, restrained shadow, 160–220ms motion. Auth uses neutral light background with a subtle forest/lime atmospheric wash, a 480px max-width white card, high-contrast labels, minimum 44px controls, and no marketing header/footer or hero collage. Lime is not small body text on white. Reduced motion removes transitions.

## 8. Component inventory
AuthSimpleState, generic callback state, links to login/home. No token-processing, client effect, or provider SDK.

## 9. Content and UX writing
“Sign-in link received” must be immediately qualified by “cannot complete or validate sign-in links”. Explicitly state no session was created. Never expose stack traces or raw provider error strings.

## 10. Primary/secondary/destructive actions
Go to sign in; back to home. No automatic redirect or session continuation. Prompt 6 must establish an allowlisted same-origin return path after validated provider exchange.

Destructive action: none in the current frontend. Authentication/account changes require a future provider-confirmed server result.

## 11. Interaction states
Missing parameters, valid-looking callback query, invalid/expired/replayed code, provider error, and unconfigured provider all render generic safe state. No token-exchange/loading/success state is simulated.

## 12. Responsive behavior
At 1440×900 and 1280×800 keep the card vertically balanced with comfortable top whitespace; at 1024×768 do not vertically clip; at 768×1024 maintain centered reading order; at 390×844 and 360×800 reduce outer spacing and card padding while retaining 44px targets. At compact widths, stack links and controls, allow long copy to wrap, and avoid fixed heights, horizontal overflow or sticky elements that cover the keyboard/focus. No desktop-only split illustration or collapsed form fields.

## 13. Accessibility
Use `main` landmark inherited from root, a single descriptive H1, explicit labels, semantic forms/buttons/links, logical DOM order, visible focus, keyboard-only operation, correct email/current-password/new-password autocomplete, allow paste and password managers, status/error text tied to fields and live region for submission outcome. Password reveal buttons expose state and accessible names. Meet WCAG 2.2 AA contrast; do not rely on color; provide 44px preferred targets. No focus trap because these are pages, not dialogs. Keep browser zoom/reflow and reduced-motion support.

Page-specific interaction/error coverage: Secret-shaped query strings never appear in HTML copy; no session/cookie is issued; no redirect to external `next`; all paths show noindex; network panel should show no auth exchange request from the current frontend.

## 14. Trust, privacy and ethical conversion
Do not log, display, copy, or persist secrets in UI; no browser storage. Callback URLs may contain credentials transiently: production must use HTTPS, avoid third-party resources, redact sensitive query values from logs/referrers, validate state/PKCE and clear secrets with safe redirect after processing.

## 15. Data and API dependencies
Current route consumes no data. Prompt 6 owns Supabase SSR PKCE/token exchange, state/nonce validation, cookie writing, provider error mapping, safe `next` validation, cache headers and session revalidation. `@supabase/ssr` and provider are not installed/configured.

## 16. SEO and metadata
- **Title:** `Authentication callback | ORINDLE` using the root metadata template; unique H1 matches.
- **Description:** concise page-specific description; never include a submitted email, status, token, or error payload.
- **Canonical:** omit for auth and callback utility paths unless deployment SEO policy explicitly requires it.
- **Indexability:** noindex,nofollow via App Router metadata; robots.txt is not used as the access-control/indexing mechanism.
- **Structured data/breadcrumbs:** none; no user-specific structured data and no public breadcrumb trail.
- **Internal links:** only real ORINDLE routes needed for safe recovery.

## 17. Acceptance criteria and test scenarios
1. Route renders server-side with one H1 and no public marketing header/footer.
2. All actions have a real destination or truthful local behavior; no auth success is fabricated.
3. Required and invalid fields have usable native/associated feedback; recovery preserves entered values without putting them in URLs.
4. Secret-shaped query strings never appear in HTML copy; no session/cookie is issued; no redirect to external `next`; all paths show noindex; network panel should show no auth exchange request from the current frontend.
5. Keyboard-only and screen-reader flows expose labels, focus, reveal state and result status.
6. At each system viewport no horizontal overflow, clipped content, overlap or obscured focus.
7. `next` accepts same-origin relative paths only; protocol-relative, absolute, backslash and malformed values fall back to `/`.
8. No tokens, passwords, provider stack traces, account-existence clues, unsupported roles, or fake success appear in rendered output.

## 18. Assumptions, unresolved dependencies and status
Known: no provider or callback configuration exists. Assumptions: Supabase SSR is the planned Prompt 6 provider handoff, not a decision already integrated. Open: exact callback URL allowlist, email link types, PKCE exchange, state and cookie behavior. Status: callback boundary placeholder only; not a working callback handler.

**Research limitations:** guidance is not substitute for task-specific user testing. Supabase/Vercel connectors are off in this workspace; no provider project was inspected or changed.
