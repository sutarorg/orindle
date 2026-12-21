# Account access unavailable — Page Design Specification

## 1. Route and page archetype
- **Route/slug:** `/auth/error`
- **Page title:** Account access unavailable
- **Archetype:** Shared authentication and permission recovery state
- **Indexability:** Private utility; noindex,nofollow.

## 2. Audience and job-to-be-done
**Audience:** A person encountering a failed/expired/revoked session, an auth boundary, or an action that may require access.

**Primary job:** Give a calm, actionable explanation without leaking provider errors, tokens, user existence, roles, or permission details.

## 3. User intent and entry points
Provider callback failure, protected-action sign-in handoff, unavailable service, expired link/session, or a future revocation signal. Current display accepts only an allowlisted `reason` enum; unknown values become generic unavailable.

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
Minimal brand/back; H1; generic explanation; static reason-specific detail from safe enum (`signed_out`, `expired`, `revoked`, `permission`, `unavailable`); sign-in and Help Centre exits. No stack or provider string.

## 6. Layout composition
Same card width and shell as auth states. Secondary explanation stays below heading and above action links; mobile links stack and remain visible.

## 7. Design tokens and component use
Use the existing `ORINDLE_DESIGN_SYSTEM.md` only: forest 950/900/850, lime 500 for one primary CTA with dark foreground, white/neutral 50–200 surfaces, text 900/700/600; Plus Jakarta Sans; 4px spacing base; 8/12/16/20/24px radii; fine neutral borders, restrained shadow, 160–220ms motion. Auth uses neutral light background with a subtle forest/lime atmospheric wash, a 480px max-width white card, high-contrast labels, minimum 44px controls, and no marketing header/footer or hero collage. Lime is not small body text on white. Reduced motion removes transitions.

## 8. Component inventory
AuthSimpleState, safe state mapper, AuthLinks, fixed allowlist of user-facing messages. No server authorization policy or account-status lookup in UI.

## 9. Content and UX writing
Use “may”, “could not confirm”, and “not connected” where the real session is unknown. Do not assert a user was signed out, banned, revoked, or lacks a role unless a trusted server has confirmed that state. “No role or eligibility decision is made in the browser.”

## 10. Primary/secondary/destructive actions
Return to sign in; Help Centre. For expired recovery, future request-new-link path can be shown only when implemented. No attempt to override permission or silently retry protected action.

Destructive action: none in the current frontend. Authentication/account changes require a future provider-confirmed server result.

## 11. Interaction states
Unknown/default -> unavailable; signed_out -> sign-in required may be relevant; expired -> link/session may have expired; revoked -> session cannot be confirmed; permission -> authentication/authorization needed but role is not exposed; service unavailable -> no request completed. Enum is not proof that any state actually occurred.

## 12. Responsive behavior
At 1440×900 and 1280×800 keep the card vertically balanced with comfortable top whitespace; at 1024×768 do not vertically clip; at 768×1024 maintain centered reading order; at 390×844 and 360×800 reduce outer spacing and card padding while retaining 44px targets. At compact widths, stack links and controls, allow long copy to wrap, and avoid fixed heights, horizontal overflow or sticky elements that cover the keyboard/focus. No desktop-only split illustration or collapsed form fields.

## 13. Accessibility
Use `main` landmark inherited from root, a single descriptive H1, explicit labels, semantic forms/buttons/links, logical DOM order, visible focus, keyboard-only operation, correct email/current-password/new-password autocomplete, allow paste and password managers, status/error text tied to fields and live region for submission outcome. Password reveal buttons expose state and accessible names. Meet WCAG 2.2 AA contrast; do not rely on color; provide 44px preferred targets. No focus trap because these are pages, not dialogs. Keep browser zoom/reflow and reduced-motion support.

Page-specific interaction/error coverage: Unknown reason falls back generic. Token/error query strings are not reflected. Every reason offers safe navigation. Directly setting `reason=permission` does not grant or remove access. No stack traces, raw provider messages, or account existence hints.

## 14. Trust, privacy and ethical conversion
Ignore arbitrary `error`, `error_description`, exception and token values. Never reveal account presence, lock status or role. Permission checks belong on server/database for every request; UI state is explanatory, not a security boundary.

## 15. Data and API dependencies
No auth API or trusted session state. Only a fixed `reason` enum selects static copy. Prompt 6 must map provider error classes safely and make server authorization authoritative; never trust client-supplied reason for access control.

## 16. SEO and metadata
- **Title:** `Account access unavailable | ORINDLE` using the root metadata template; unique H1 matches.
- **Description:** concise page-specific description; never include a submitted email, status, token, or error payload.
- **Canonical:** omit for auth and callback utility paths unless deployment SEO policy explicitly requires it.
- **Indexability:** noindex,nofollow via App Router metadata; robots.txt is not used as the access-control/indexing mechanism.
- **Structured data/breadcrumbs:** none; no user-specific structured data and no public breadcrumb trail.
- **Internal links:** only real ORINDLE routes needed for safe recovery.

## 17. Acceptance criteria and test scenarios
1. Route renders server-side with one H1 and no public marketing header/footer.
2. All actions have a real destination or truthful local behavior; no auth success is fabricated.
3. Required and invalid fields have usable native/associated feedback; recovery preserves entered values without putting them in URLs.
4. Unknown reason falls back generic. Token/error query strings are not reflected. Every reason offers safe navigation. Directly setting `reason=permission` does not grant or remove access. No stack traces, raw provider messages, or account existence hints.
5. Keyboard-only and screen-reader flows expose labels, focus, reveal state and result status.
6. At each system viewport no horizontal overflow, clipped content, overlap or obscured focus.
7. `next` accepts same-origin relative paths only; protocol-relative, absolute, backslash and malformed values fall back to `/`.
8. No tokens, passwords, provider stack traces, account-existence clues, unsupported roles, or fake success appear in rendered output.

## 18. Assumptions, unresolved dependencies and status
Known: no session or permission service exists. Assumptions: query enum is UX routing only and untrusted. Open: exact error classes, support workflow, lockout policy and revocation events. Status: implemented safe presentation; permission/access enforcement remains Prompt 6/backend.

**Research limitations:** guidance is not substitute for task-specific user testing. Supabase/Vercel connectors are off in this workspace; no provider project was inspected or changed.

## Prompt 5 extension — session and authorization language
- `/unauthorized` and `/session-expired` do not perform authorization or confirm a live session expiry. Preserve non-enumerating language and no raw provider/token values.
- Email verification states `/email/verification-sent`, `/email/verified`, `/email/expired`, `/email/failed` never claim delivery, validity or account mutation. Auth provider, email sender and callback remain unconnected.
- See individual 18-part specs and `docs/design/PROMPT_6_LEGAL_SYSTEM_HANDOFF.md`.
