# Sign in — Page Design Specification

## 1. Route and page archetype
- **Route/slug:** `/login`
- **Page title:** Sign in
- **Archetype:** Focused account-entry form
- **Indexability:** Private utility; noindex,nofollow.

## 2. Audience and job-to-be-done
**Audience:** Returning buyers or sellers who need to enter their ORINDLE account.

**Primary job:** Submit an email/password pair to the configured auth provider when Prompt 6 integrates it; current Stage 2 only presents and validates the frontend form.

## 3. User intent and entry points
Shared header Sign in; a protected-action sign-in handoff; links from registration, password recovery, and external bookmarks. Preserve only a safe same-origin relative `next` path. After future server-confirmed authentication, Prompt 6 may resume the allowed return path; this stage never redirects as if sign-in succeeded.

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
Minimal brand/back link; one H1 and brief instruction; visible integration-unavailable notice; labelled email and password fields; reveal-password control; submit; inline validation/status; password recovery and create-account exits.

## 6. Layout composition
Centered card (maximum 480px) on a quiet neutral background with a subtle forest/lime glow; desktop remains a single narrow column, not a split marketing layout. Tablet keeps the same reading order and width cap. Mobile uses 14px minimum side gutters, full-width fields/action, and no sticky overlay. Shared public header/footer are omitted; compact ORINDLE brand and Home exit remain.

## 7. Design tokens and component use
Use the existing `ORINDLE_DESIGN_SYSTEM.md` only: forest 950/900/850, lime 500 for one primary CTA with dark foreground, white/neutral 50–200 surfaces, text 900/700/600; Plus Jakarta Sans; 4px spacing base; 8/12/16/20/24px radii; fine neutral borders, restrained shadow, 160–220ms motion. Auth uses neutral light background with a subtle forest/lime atmospheric wash, a 480px max-width white card, high-contrast labels, minimum 44px controls, and no marketing header/footer or hero collage. Lime is not small body text on white. Reduced motion removes transitions.

## 8. Component inventory
AuthFrame, Brand, AuthForm(login), labelled email/password fields, password visibility toggle, inline status, recovery and registration links. Avoid social-provider buttons because none is configured.

## 9. Content and UX writing
Use “Welcome back”, “Email address”, “Password”, “Sign in”, “Forgot your password?” and “Create an account”. Explain plainly that authentication is not connected; do not suggest credentials were checked. Never say whether an address is registered.

## 10. Primary/secondary/destructive actions
Primary Sign in: frontend required/email validation only; current client prevents network submission and reports “Sign-in is not connected yet. No credentials were sent.” Secondary recovery and registration links retain safe `next`. Back to ORINDLE returns home. No password or account mutation is claimed.

Destructive action: none in the current frontend. Authentication/account changes require a future provider-confirmed server result.

## 11. Interaction states
Default empty; email missing/invalid and password missing (native constraint validation); password visible/hidden; focused/filled; confirmation not applicable; submit pressed -> stable unavailable notice, with values retained; repeat attempt; malformed or unsafe return URL -> `/`; provider/network/loading/success/locked/permission outcomes are not simulated. Future service errors must be mapped generically and must not enumerate accounts.

## 12. Responsive behavior
At 1440×900 and 1280×800 keep the card vertically balanced with comfortable top whitespace; at 1024×768 do not vertically clip; at 768×1024 maintain centered reading order; at 390×844 and 360×800 reduce outer spacing and card padding while retaining 44px targets. At compact widths, stack links and controls, allow long copy to wrap, and avoid fixed heights, horizontal overflow or sticky elements that cover the keyboard/focus. No desktop-only split illustration or collapsed form fields.

## 13. Accessibility
Use `main` landmark inherited from root, a single descriptive H1, explicit labels, semantic forms/buttons/links, logical DOM order, visible focus, keyboard-only operation, correct email/current-password/new-password autocomplete, allow paste and password managers, status/error text tied to fields and live region for submission outcome. Password reveal buttons expose state and accessible names. Meet WCAG 2.2 AA contrast; do not rely on color; provide 44px preferred targets. No focus trap because these are pages, not dialogs. Keep browser zoom/reflow and reduced-motion support.

Page-specific interaction/error coverage: Valid-looking input still produces the explicit no-network state and preserves values; do not assert login success. Invalid email/missing fields are announced through browser validity semantics. Toggle is keyboard operable and does not clear password. No credentials appear in URL, storage, logs, or visible feedback.

## 14. Trust, privacy and ethical conversion
Current fields stay in component memory only and are never posted, logged, or persisted. No account-existence oracle, CAPTCHA, fake social login, secret in local storage, or fabricated session. Ensure production server validates credentials and uses secure cookie/session handling.

## 15. Data and API dependencies
Stage 2 has no provider, API, Server Action, session, account lookup, or network request. Local fields are email and password; only browser constraint checks. Prompt 6 owns Supabase SSR clients, server validation/rate limits, neutral credential errors, cookie session, user revalidation, auth lifecycle, and audit/abuse handling.

## 16. SEO and metadata
- **Title:** `Sign in | ORINDLE` using the root metadata template; unique H1 matches.
- **Description:** concise page-specific description; never include a submitted email, status, token, or error payload.
- **Canonical:** omit for auth and callback utility paths unless deployment SEO policy explicitly requires it.
- **Indexability:** noindex,nofollow via App Router metadata; robots.txt is not used as the access-control/indexing mechanism.
- **Structured data/breadcrumbs:** none; no user-specific structured data and no public breadcrumb trail.
- **Internal links:** only real ORINDLE routes needed for safe recovery.

## 17. Acceptance criteria and test scenarios
1. Route renders server-side with one H1 and no public marketing header/footer.
2. All actions have a real destination or truthful local behavior; no auth success is fabricated.
3. Required and invalid fields have usable native/associated feedback; recovery preserves entered values without putting them in URLs.
4. Valid-looking input still produces the explicit no-network state and preserves values; do not assert login success. Invalid email/missing fields are announced through browser validity semantics. Toggle is keyboard operable and does not clear password. No credentials appear in URL, storage, logs, or visible feedback.
5. Keyboard-only and screen-reader flows expose labels, focus, reveal state and result status.
6. At each system viewport no horizontal overflow, clipped content, overlap or obscured focus.
7. `next` accepts same-origin relative paths only; protocol-relative, absolute, backslash and malformed values fall back to `/`.
8. No tokens, passwords, provider stack traces, account-existence clues, unsupported roles, or fake success appear in rendered output.

## 18. Assumptions, unresolved dependencies and status
Known: frontend-only and provider unconfigured. Assumptions: email/password is the initial provider flow because this page is explicitly requested; provider policy is unresolved. Prompt 6 must decide actual method, auth rules, session policy, lockout/rate limits, callback allowlist and protected-route authorization. Status: implemented frontend preview, not production authentication; browser visual QA remains outstanding.

**Research limitations:** guidance is not substitute for task-specific user testing. Supabase/Vercel connectors are off in this workspace; no provider project was inspected or changed.
