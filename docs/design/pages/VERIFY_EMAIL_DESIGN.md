# Check your email — Page Design Specification

## 1. Route and page archetype
- **Route/slug:** `/verify-email`
- **Page title:** Check your email
- **Archetype:** Email verification status / next-step state
- **Indexability:** Private utility; noindex,nofollow.

## 2. Audience and job-to-be-done
**Audience:** A user expecting verification after a future successful registration or requesting a fresh verification message.

**Primary job:** Explain email-confirmation next steps without claiming an account or message exists.

## 3. User intent and entry points
Future provider-confirmed registration result or external verification link; this current page may also be opened directly. It must not display an address supplied in query parameters.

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
Compact brand/back; one H1; explanatory neutral status; clear statement that no email/account was created in this preview; safe guidance for a link recipient; sign-in and register exits. No resend action pretending to send.

## 6. Layout composition
Single-column status card, visually consistent with form pages. Icon is decorative/redundant with heading and hidden from AT. Mobile text wraps without truncation and actions stack.

## 7. Design tokens and component use
Use the existing `ORINDLE_DESIGN_SYSTEM.md` only: forest 950/900/850, lime 500 for one primary CTA with dark foreground, white/neutral 50–200 surfaces, text 900/700/600; Plus Jakarta Sans; 4px spacing base; 8/12/16/20/24px radii; fine neutral borders, restrained shadow, 160–220ms motion. Auth uses neutral light background with a subtle forest/lime atmospheric wash, a 480px max-width white card, high-contrast labels, minimum 44px controls, and no marketing header/footer or hero collage. Lime is not small body text on white. Reduced motion removes transitions.

## 8. Component inventory
AuthSimpleState, status panel, decorative mail-check icon, links to sign-in/register/home. Resend is omitted until provider wiring.

## 9. Content and UX writing
Heading “Check your email” is a familiar destination, but pair it with the explicit truth: email verification is not connected and no account/email was created by this preview. Do not claim successful registration or identify a target address.

## 10. Primary/secondary/destructive actions
Return to sign in; create account; home. No resend/recheck operation is offered because there is no backend. A future resend action must be throttled and return enumeration-safe feedback.

Destructive action: none in the current frontend. Authentication/account changes require a future provider-confirmed server result.

## 11. Interaction states
Direct visit; registration not attempted; external link recipient; provider delivery failure/expired link are not resolved client-side. Current copy explains the boundary and does not imply a verified state. Callback errors lead to `/auth/error` without token details.

## 12. Responsive behavior
At 1440×900 and 1280×800 keep the card vertically balanced with comfortable top whitespace; at 1024×768 do not vertically clip; at 768×1024 maintain centered reading order; at 390×844 and 360×800 reduce outer spacing and card padding while retaining 44px targets. At compact widths, stack links and controls, allow long copy to wrap, and avoid fixed heights, horizontal overflow or sticky elements that cover the keyboard/focus. No desktop-only split illustration or collapsed form fields.

## 13. Accessibility
Use `main` landmark inherited from root, a single descriptive H1, explicit labels, semantic forms/buttons/links, logical DOM order, visible focus, keyboard-only operation, correct email/current-password/new-password autocomplete, allow paste and password managers, status/error text tied to fields and live region for submission outcome. Password reveal buttons expose state and accessible names. Meet WCAG 2.2 AA contrast; do not rely on color; provide 44px preferred targets. No focus trap because these are pages, not dialogs. Keep browser zoom/reflow and reduced-motion support.

Page-specific interaction/error coverage: Page never claims delivery, account creation, verification, or resend. No query-provided email or token is rendered. Links all target current routes and remain keyboard reachable.

## 14. Trust, privacy and ethical conversion
Never display or query account existence; do not put an email in the page URL; do not echo verification token/code. Advise the user not to share verification links or codes. No storage or mail request.

## 15. Data and API dependencies
No email/account context is accepted by this page and no provider API exists. Prompt 6 must implement email confirmation policy, allowlisted callback URL, verified sender/SMTP, single-use token checks and generic error mapping.

## 16. SEO and metadata
- **Title:** `Check your email | ORINDLE` using the root metadata template; unique H1 matches.
- **Description:** concise page-specific description; never include a submitted email, status, token, or error payload.
- **Canonical:** omit for auth and callback utility paths unless deployment SEO policy explicitly requires it.
- **Indexability:** noindex,nofollow via App Router metadata; robots.txt is not used as the access-control/indexing mechanism.
- **Structured data/breadcrumbs:** none; no user-specific structured data and no public breadcrumb trail.
- **Internal links:** only real ORINDLE routes needed for safe recovery.

## 17. Acceptance criteria and test scenarios
1. Route renders server-side with one H1 and no public marketing header/footer.
2. All actions have a real destination or truthful local behavior; no auth success is fabricated.
3. Required and invalid fields have usable native/associated feedback; recovery preserves entered values without putting them in URLs.
4. Page never claims delivery, account creation, verification, or resend. No query-provided email or token is rendered. Links all target current routes and remain keyboard reachable.
5. Keyboard-only and screen-reader flows expose labels, focus, reveal state and result status.
6. At each system viewport no horizontal overflow, clipped content, overlap or obscured focus.
7. `next` accepts same-origin relative paths only; protocol-relative, absolute, backslash and malformed values fall back to `/`.
8. No tokens, passwords, provider stack traces, account-existence clues, unsupported roles, or fake success appear in rendered output.

## 18. Assumptions, unresolved dependencies and status
Known: registration and email delivery are unimplemented; `/verify-email` route is a state surface only. Open: sender/domain reputation, confirmation policy, expiry, retry cadence, expired-link recovery, and how provider communicates result. Status: informative frontend state, not proof of verification.

**Research limitations:** guidance is not substitute for task-specific user testing. Supabase/Vercel connectors are off in this workspace; no provider project was inspected or changed.
