# Create an account — Page Design Specification

## 1. Route and page archetype
- **Route/slug:** `/register`
- **Page title:** Create an account
- **Archetype:** Focused account-creation form
- **Indexability:** Private utility; noindex,nofollow.

## 2. Audience and job-to-be-done
**Audience:** A new buyer or seller who wants one ORINDLE account.

**Primary job:** Capture the minimum inputs for a future provider-backed registration while making its current unavailable status unambiguous.

## 3. User intent and entry points
Header account entry, login link, and protected-action handoff. Retain only safe relative `next`; do not infer buyer/seller role or eligibility from client input.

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
Brand/back; one H1 and explanatory sentence; no-network notice; labelled email, password, confirm-password fields; show/hide controls; submit; inline mismatch/status feedback; sign-in exit. Verification is a separate route but is not presented as a completed registration result.

## 6. Layout composition
Same single-column 480px auth card and minimal chrome as login. At all widths field order remains email, password, confirm; mobile controls are full width and comfortable. No marketing navigation, hero illustration, social provider list, role selector, or distracting promotional panel.

## 7. Design tokens and component use
Use the existing `ORINDLE_DESIGN_SYSTEM.md` only: forest 950/900/850, lime 500 for one primary CTA with dark foreground, white/neutral 50–200 surfaces, text 900/700/600; Plus Jakarta Sans; 4px spacing base; 8/12/16/20/24px radii; fine neutral borders, restrained shadow, 160–220ms motion. Auth uses neutral light background with a subtle forest/lime atmospheric wash, a 480px max-width white card, high-contrast labels, minimum 44px controls, and no marketing header/footer or hero collage. Lime is not small body text on white. Reduced motion removes transitions.

## 8. Component inventory
AuthFrame, AuthForm(register), email/password/confirmation fields, show/hide controls, password match validation, no-network notice, sign-in link. No role selector until authorization/product rules are defined.

## 9. Content and UX writing
“Create your account”, “Email address”, “Password”, “Confirm password”, “Create account”. State that no account will be created in this preview. Password policy must come from confirmed provider rules; do not invent complexity rules or consent/policy text.

## 10. Primary/secondary/destructive actions
Primary Create account validates required fields and matching passwords locally; current handler sends nothing and explicitly reports no account/email was created. Existing-account sign-in link retains safe `next`. No redirect to verification is allowed on an unperformed registration.

Destructive action: none in the current frontend. Authentication/account changes require a future provider-confirmed server result.

## 11. Interaction states
Empty/default; invalid/missing email; missing password; confirm mismatch (associated error, focus confirmation, preserve values); password reveal; unavailable submission; repeat attempt. No user-exists result, email delivery success, verified/pending account, rate-limit outcome, role, or account status is fabricated.

## 12. Responsive behavior
At 1440×900 and 1280×800 keep the card vertically balanced with comfortable top whitespace; at 1024×768 do not vertically clip; at 768×1024 maintain centered reading order; at 390×844 and 360×800 reduce outer spacing and card padding while retaining 44px targets. At compact widths, stack links and controls, allow long copy to wrap, and avoid fixed heights, horizontal overflow or sticky elements that cover the keyboard/focus. No desktop-only split illustration or collapsed form fields.

## 13. Accessibility
Use `main` landmark inherited from root, a single descriptive H1, explicit labels, semantic forms/buttons/links, logical DOM order, visible focus, keyboard-only operation, correct email/current-password/new-password autocomplete, allow paste and password managers, status/error text tied to fields and live region for submission outcome. Password reveal buttons expose state and accessible names. Meet WCAG 2.2 AA contrast; do not rely on color; provide 44px preferred targets. No focus trap because these are pages, not dialogs. Keep browser zoom/reflow and reduced-motion support.

Page-specific interaction/error coverage: Mismatch is announced and focus moves to confirm field; equal values only advance to an honest no-network status; no verify-email navigation or success. Values remain in current component state across recoverable errors; refresh clears them. Passwords are never copied into status/URL.

## 14. Trust, privacy and ethical conversion
No data is transmitted or persisted. Never reveal duplicate-account existence. Registration must not ask for role or seller status now. In Prompt 6, use generic response wording, provider rate-limits, secure server-side checks, and avoid account enumeration.

## 15. Data and API dependencies
Only email and two transient password fields. No profile/name/phone/role fields or database contract are confirmed. Prompt 6 owns provider signup, email redirect configuration, confirmation policy, safe return state, password requirements sourced from provider, and server errors.

## 16. SEO and metadata
- **Title:** `Create an account | ORINDLE` using the root metadata template; unique H1 matches.
- **Description:** concise page-specific description; never include a submitted email, status, token, or error payload.
- **Canonical:** omit for auth and callback utility paths unless deployment SEO policy explicitly requires it.
- **Indexability:** noindex,nofollow via App Router metadata; robots.txt is not used as the access-control/indexing mechanism.
- **Structured data/breadcrumbs:** none; no user-specific structured data and no public breadcrumb trail.
- **Internal links:** only real ORINDLE routes needed for safe recovery.

## 17. Acceptance criteria and test scenarios
1. Route renders server-side with one H1 and no public marketing header/footer.
2. All actions have a real destination or truthful local behavior; no auth success is fabricated.
3. Required and invalid fields have usable native/associated feedback; recovery preserves entered values without putting them in URLs.
4. Mismatch is announced and focus moves to confirm field; equal values only advance to an honest no-network status; no verify-email navigation or success. Values remain in current component state across recoverable errors; refresh clears them. Passwords are never copied into status/URL.
5. Keyboard-only and screen-reader flows expose labels, focus, reveal state and result status.
6. At each system viewport no horizontal overflow, clipped content, overlap or obscured focus.
7. `next` accepts same-origin relative paths only; protocol-relative, absolute, backslash and malformed values fall back to `/`.
8. No tokens, passwords, provider stack traces, account-existence clues, unsupported roles, or fake success appear in rendered output.

## 18. Assumptions, unresolved dependencies and status
Known: no auth backend, sender, policy pages, or role model is configured. Assumptions: email/password is planned but subject to Prompt 6. Open: provider email confirmation, terms/privacy consent requirements, minimum age/legal requirements, seller onboarding eligibility. Status: frontend-only; no account created; not launch ready.

**Research limitations:** guidance is not substitute for task-specific user testing. Supabase/Vercel connectors are off in this workspace; no provider project was inspected or changed.
