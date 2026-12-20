# Choose a new password — Page Design Specification

## 1. Route and page archetype
- **Route/slug:** `/reset-password`
- **Page title:** Choose a new password
- **Archetype:** Recovery completion form / protected auth state
- **Indexability:** Private utility; noindex,nofollow.

## 2. Audience and job-to-be-done
**Audience:** A person who has opened a legitimate recovery link in a future integrated auth flow.

**Primary job:** Present a clear password-change surface; current frontend cannot validate a link or change a password.

## 3. User intent and entry points
Only an email-provider recovery link should eventually land here via a server-validated callback/session exchange. Direct navigation or missing/expired/replayed link must not imply authorization. Sign-in remains a clear exit.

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
Minimal brand/back; heading and context; no-network notice; new password + confirmation; accessible show/hide; local match validation; submit; truthful no-change status; login exit. In the current UI no token is read/rendered.

## 6. Layout composition
Same narrow single-column auth card. Keep two password fields adjacent with repeated labels; no token/code field unless provider contract later explicitly requires it. Mobile full-width controls and visible keyboard focus.

## 7. Design tokens and component use
Use the existing `ORINDLE_DESIGN_SYSTEM.md` only: forest 950/900/850, lime 500 for one primary CTA with dark foreground, white/neutral 50–200 surfaces, text 900/700/600; Plus Jakarta Sans; 4px spacing base; 8/12/16/20/24px radii; fine neutral borders, restrained shadow, 160–220ms motion. Auth uses neutral light background with a subtle forest/lime atmospheric wash, a 480px max-width white card, high-contrast labels, minimum 44px controls, and no marketing header/footer or hero collage. Lime is not small body text on white. Reduced motion removes transitions.

## 8. Component inventory
AuthFrame, AuthForm(reset), new-password/confirm fields, show/hide buttons, local equality check, unavailable status, login link.

## 9. Content and UX writing
“Choose a new password”, “New password”, “Confirm new password”, “Save new password”. Do not show invented strength rules or assume that a link is valid. Clearly say the password will not be changed in this preview.

## 10. Primary/secondary/destructive actions
Save new password locally checks required and equality, then states that update is not connected and password was not changed. No client-side session claim, token exchange, redirect, or sign-out.

Destructive action: none in the current frontend. Authentication/account changes require a future provider-confirmed server result.

## 11. Interaction states
Direct entry; empty values; missing password; mismatch with associated alert/focus; reveal/hide; valid matching values -> no-change feedback; expired/invalid/replayed token is an unverified integration state represented on `/auth/error?reason=expired`; no success state in current scope.

## 12. Responsive behavior
At 1440×900 and 1280×800 keep the card vertically balanced with comfortable top whitespace; at 1024×768 do not vertically clip; at 768×1024 maintain centered reading order; at 390×844 and 360×800 reduce outer spacing and card padding while retaining 44px targets. At compact widths, stack links and controls, allow long copy to wrap, and avoid fixed heights, horizontal overflow or sticky elements that cover the keyboard/focus. No desktop-only split illustration or collapsed form fields.

## 13. Accessibility
Use `main` landmark inherited from root, a single descriptive H1, explicit labels, semantic forms/buttons/links, logical DOM order, visible focus, keyboard-only operation, correct email/current-password/new-password autocomplete, allow paste and password managers, status/error text tied to fields and live region for submission outcome. Password reveal buttons expose state and accessible names. Meet WCAG 2.2 AA contrast; do not rely on color; provide 44px preferred targets. No focus trap because these are pages, not dialogs. Keep browser zoom/reflow and reduced-motion support.

Page-specific interaction/error coverage: Mismatch yields actionable field error; matching values do not call API or show success. Deep-link without an integration session cannot falsely report change. URL/query data is never echoed. Password-manager autofill and paste work.

## 14. Trust, privacy and ethical conversion
No URL token is rendered or stored by this page and passwords remain in memory only. Never send password/token to an unconfigured endpoint, include values in logs, or expose a stack trace. Prompt 6 must exchange callback credentials server-side and validate recovery session before update.

## 15. Data and API dependencies
Transient new password and confirmation only; no API. Future provider update requires a verified recovery session, server-side policy/authorization and minimal response. Password complexity, history, reauthentication and session invalidation policy remain provider/product decisions.

## 16. SEO and metadata
- **Title:** `Choose a new password | ORINDLE` using the root metadata template; unique H1 matches.
- **Description:** concise page-specific description; never include a submitted email, status, token, or error payload.
- **Canonical:** omit for auth and callback utility paths unless deployment SEO policy explicitly requires it.
- **Indexability:** noindex,nofollow via App Router metadata; robots.txt is not used as the access-control/indexing mechanism.
- **Structured data/breadcrumbs:** none; no user-specific structured data and no public breadcrumb trail.
- **Internal links:** only real ORINDLE routes needed for safe recovery.

## 17. Acceptance criteria and test scenarios
1. Route renders server-side with one H1 and no public marketing header/footer.
2. All actions have a real destination or truthful local behavior; no auth success is fabricated.
3. Required and invalid fields have usable native/associated feedback; recovery preserves entered values without putting them in URLs.
4. Mismatch yields actionable field error; matching values do not call API or show success. Deep-link without an integration session cannot falsely report change. URL/query data is never echoed. Password-manager autofill and paste work.
5. Keyboard-only and screen-reader flows expose labels, focus, reveal state and result status.
6. At each system viewport no horizontal overflow, clipped content, overlap or obscured focus.
7. `next` accepts same-origin relative paths only; protocol-relative, absolute, backslash and malformed values fall back to `/`.
8. No tokens, passwords, provider stack traces, account-existence clues, unsupported roles, or fake success appear in rendered output.

## 18. Assumptions, unresolved dependencies and status
Known: provider/session/callback/mail setup absent. Supabase docs describe recovery redirect and update only after session exists. Open: provider-specific expiry/rotation, password rules, session revocation after reset, and redirect allowlist. Status: visual and local validation only, not an operational reset form.

**Research limitations:** guidance is not substitute for task-specific user testing. Supabase/Vercel connectors are off in this workspace; no provider project was inspected or changed.
