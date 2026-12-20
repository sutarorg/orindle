# Reset your password — Page Design Specification

## 1. Route and page archetype
- **Route/slug:** `/forgot-password`
- **Page title:** Reset your password
- **Archetype:** Privacy-preserving recovery request
- **Indexability:** Private utility; noindex,nofollow.

## 2. Audience and job-to-be-done
**Audience:** A person unable to sign in who wants to regain account access.

**Primary job:** Collect an email for a future password-recovery request without disclosing account existence.

## 3. User intent and entry points
Login recovery link, external bookmark, or a safe protected-action flow. Preserve safe relative `next` through the return link; recovery itself must not redirect before provider confirmation.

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
Minimal brand/back; one H1; plain explanation; no-network/privacy notice; single labelled email field; Continue; truthful status; back-to-login link.

## 6. Layout composition
Focused single-column card, narrower feel but same 480px cap as login. Keep field and submit close; no full marketing nav. Mobile uses a full-width email field and button, no keyboard-obscuring sticky elements.

## 7. Design tokens and component use
Use the existing `ORINDLE_DESIGN_SYSTEM.md` only: forest 950/900/850, lime 500 for one primary CTA with dark foreground, white/neutral 50–200 surfaces, text 900/700/600; Plus Jakarta Sans; 4px spacing base; 8/12/16/20/24px radii; fine neutral borders, restrained shadow, 160–220ms motion. Auth uses neutral light background with a subtle forest/lime atmospheric wash, a 480px max-width white card, high-contrast labels, minimum 44px controls, and no marketing header/footer or hero collage. Lime is not small body text on white. Reduced motion removes transitions.

## 8. Component inventory
AuthFrame, AuthForm(forgot), email field with email autocomplete, submit, polite status, sign-in exit.

## 9. Content and UX writing
“Reset your password” and “Enter the email address associated with your account to continue.” Submit uses “Continue”. Never say “email sent” in this frontend. If/when wired, use the same confirmation wording for known and unknown accounts.

## 10. Primary/secondary/destructive actions
Continue performs only local email validity; current action explicitly says recovery is not connected, no email was sent, and account existence is not checked. Back to sign in preserves safe `next`.

Destructive action: none in the current frontend. Authentication/account changes require a future provider-confirmed server result.

## 11. Interaction states
Empty; missing/invalid email; valid-looking address; unavailable response; retry with unchanged input; no account-existence-specific state. Future expiry/rate-limit/provider failures must not reveal account existence or token details.

## 12. Responsive behavior
At 1440×900 and 1280×800 keep the card vertically balanced with comfortable top whitespace; at 1024×768 do not vertically clip; at 768×1024 maintain centered reading order; at 390×844 and 360×800 reduce outer spacing and card padding while retaining 44px targets. At compact widths, stack links and controls, allow long copy to wrap, and avoid fixed heights, horizontal overflow or sticky elements that cover the keyboard/focus. No desktop-only split illustration or collapsed form fields.

## 13. Accessibility
Use `main` landmark inherited from root, a single descriptive H1, explicit labels, semantic forms/buttons/links, logical DOM order, visible focus, keyboard-only operation, correct email/current-password/new-password autocomplete, allow paste and password managers, status/error text tied to fields and live region for submission outcome. Password reveal buttons expose state and accessible names. Meet WCAG 2.2 AA contrast; do not rely on color; provide 44px preferred targets. No focus trap because these are pages, not dialogs. Keep browser zoom/reflow and reduced-motion support.

Page-specific interaction/error coverage: Valid address shows “No email was sent” state; no navigation to verify/reset and no claim of queued mail. Invalid address invokes visible browser validity. Email remains in field on unavailable/retry; email never appears in query string.

## 14. Trust, privacy and ethical conversion
Email remains local; no network request or local persistence. Do not reveal account existence through copy, status timing, or differentiated response. Recovery links/tokens must be single-use and protected by provider configuration in Prompt 6; never echo tokens.

## 15. Data and API dependencies
Transient email only. No API or provider exists. Prompt 6 must call configured Supabase recovery method server/browser-side according to final architecture; allowlist exact redirect URL to `/reset-password`; use generic confirmation; configure SMTP, rate-limit and expiry; validate session at reset page.

## 16. SEO and metadata
- **Title:** `Reset your password | ORINDLE` using the root metadata template; unique H1 matches.
- **Description:** concise page-specific description; never include a submitted email, status, token, or error payload.
- **Canonical:** omit for auth and callback utility paths unless deployment SEO policy explicitly requires it.
- **Indexability:** noindex,nofollow via App Router metadata; robots.txt is not used as the access-control/indexing mechanism.
- **Structured data/breadcrumbs:** none; no user-specific structured data and no public breadcrumb trail.
- **Internal links:** only real ORINDLE routes needed for safe recovery.

## 17. Acceptance criteria and test scenarios
1. Route renders server-side with one H1 and no public marketing header/footer.
2. All actions have a real destination or truthful local behavior; no auth success is fabricated.
3. Required and invalid fields have usable native/associated feedback; recovery preserves entered values without putting them in URLs.
4. Valid address shows “No email was sent” state; no navigation to verify/reset and no claim of queued mail. Invalid address invokes visible browser validity. Email remains in field on unavailable/retry; email never appears in query string.
5. Keyboard-only and screen-reader flows expose labels, focus, reveal state and result status.
6. At each system viewport no horizontal overflow, clipped content, overlap or obscured focus.
7. `next` accepts same-origin relative paths only; protocol-relative, absolute, backslash and malformed values fall back to `/`.
8. No tokens, passwords, provider stack traces, account-existence clues, unsupported roles, or fake success appear in rendered output.

## 18. Assumptions, unresolved dependencies and status
Known: email sender and auth provider are absent. Supabase password reset documentation requires configured redirect and email delivery. Assumption: email recovery is the intended method. Open: SMTP sender, expiry, throttling, provider redirect allowlist, support escalation. Status: frontend only; no recovery email is sent.

**Research limitations:** guidance is not substitute for task-specific user testing. Supabase/Vercel connectors are off in this workspace; no provider project was inspected or changed.
