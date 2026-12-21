# Sign-out, expired, and revoked session states — Page Design Specification

## 1. Route and page archetype
- **Route/slug:** `No separate route. Shared informational states on `/auth/error?reason=signed_out|expired|revoked` (no additional endpoint).`
- **Page title:** Sign-out, expired, and revoked session states
- **Archetype:** Cross-route session lifecycle and recovery specification
- **Indexability:** The rendered `/auth/error` state is private utility, noindex,nofollow. This specification adds no route.

## 2. Audience and job-to-be-done
**Audience:** A returning account holder whose session ends, expires, is revoked, or who explicitly signs out.

**Primary job:** Explain what happened, protect private state, and offer safe re-entry without falsely claiming that this Stage 2 frontend can manage a session.

## 3. User intent and entry points
Future explicit user sign-out; session expiry during navigation; provider/admin revocation; invalid refresh; permission denial. Current app has no session cookie, sign-out action, or authoritative session source; the route states are documentation/presentation only.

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
No persistent auth menu or dashboard yet. If a trusted integration event exists, display a concise status and return-to-login route; protected pages must enforce authorization server-side and avoid rendering stale/private data. Signed-out confirmation may be transient and should not require an extra page.

## 6. Layout composition
Use inline status on an existing destination or `/auth/error` for recoverable interruption; no new session route. Keep public site chrome for normal public browsing. Clear private content before exposing a signed-out state; mobile remains non-blocking and focus stays on meaningful explanation.

## 7. Design tokens and component use
Use the existing `ORINDLE_DESIGN_SYSTEM.md` only: forest 950/900/850, lime 500 for one primary CTA with dark foreground, white/neutral 50–200 surfaces, text 900/700/600; Plus Jakarta Sans; 4px spacing base; 8/12/16/20/24px radii; fine neutral borders, restrained shadow, 160–220ms motion. Auth uses neutral light background with a subtle forest/lime atmospheric wash, a 480px max-width white card, high-contrast labels, minimum 44px controls, and no marketing header/footer or hero collage. Lime is not small body text on white. Reduced motion removes transitions.

## 8. Component inventory
AuthErrorState reason mapper, sign-in link, safe return path. Prompt 6 may add a sign-out control to an authenticated shell only after real session integration; no active sign-out control is created now.

## 9. Content and UX writing
Signed out: “You are signed out” only after trusted sign-out completion. Expired: “Your session may have expired. Sign in again to continue.” Revoked: “This session can no longer be used. Sign in again or contact support if unexpected.” Current generic demo text avoids asserting these as facts.

## 10. Primary/secondary/destructive actions
Future sign-out: explicit user action -> provider/server invalidation -> safe public destination; avoid asking for confirmation for ordinary sign-out, but give clear feedback. Expired/revoked: sign in again, safe same-origin `next` only; never replay credentials automatically. Current frontend performs none of these operations.

Destructive action: none in the current frontend. Authentication/account changes require a future provider-confirmed server result.

## 11. Interaction states
Authenticated (future, server-confirmed); explicit sign-out pending/completed/failure; expired or refresh failure; revoked session; permission denied; service unavailable; network offline; multiple tabs/stale UI. Current implementation only documents states; `/auth/error` renders static explanations and never confirms session truth.

## 12. Responsive behavior
At 1440×900 and 1280×800 keep the card vertically balanced with comfortable top whitespace; at 1024×768 do not vertically clip; at 768×1024 maintain centered reading order; at 390×844 and 360×800 reduce outer spacing and card padding while retaining 44px targets. At compact widths, stack links and controls, allow long copy to wrap, and avoid fixed heights, horizontal overflow or sticky elements that cover the keyboard/focus. No desktop-only split illustration or collapsed form fields.

## 13. Accessibility
Use `main` landmark inherited from root, a single descriptive H1, explicit labels, semantic forms/buttons/links, logical DOM order, visible focus, keyboard-only operation, correct email/current-password/new-password autocomplete, allow paste and password managers, status/error text tied to fields and live region for submission outcome. Password reveal buttons expose state and accessible names. Meet WCAG 2.2 AA contrast; do not rely on color; provide 44px preferred targets. No focus trap because these are pages, not dialogs. Keep browser zoom/reflow and reduced-motion support.

Page-specific interaction/error coverage: Current routes never claim a real sign-out, expiry, or revocation occurred. Future E2E tests must verify stale session cannot access protected data, revocation takes effect, logout invalidates server session and cached UI, `next` cannot be external, and errors expose no token/stack/account status.

## 14. Trust, privacy and ethical conversion
Use secure httpOnly cookie/session policy in integration; never store tokens in localStorage. Server revalidates identity/authorization on each protected request, clears private caches on sign-out, handles multi-tab consistency, prevents stale private UI and redacts secrets. Do not make role/account-status decisions client-side.

## 15. Data and API dependencies
No session data or sign-out endpoint currently exists. Prompt 6 owns Supabase cookie session refresh, server-side identity validation (`getUser()`/current documented equivalent), invalidation, protected resource authorization/RLS, cache control, cross-tab behavior and safe redirects.

## 16. SEO and metadata
- **Title:** `Sign-out, expired, and revoked session states | ORINDLE` using the root metadata template; unique H1 matches.
- **Description:** concise page-specific description; never include a submitted email, status, token, or error payload.
- **Canonical:** omit for auth and callback utility paths unless deployment SEO policy explicitly requires it.
- **Indexability:** noindex,nofollow via App Router metadata; robots.txt is not used as the access-control/indexing mechanism.
- **Structured data/breadcrumbs:** none; no user-specific structured data and no public breadcrumb trail.
- **Internal links:** only real ORINDLE routes needed for safe recovery.

## 17. Acceptance criteria and test scenarios
1. Route renders server-side with one H1 and no public marketing header/footer.
2. All actions have a real destination or truthful local behavior; no auth success is fabricated.
3. Required and invalid fields have usable native/associated feedback; recovery preserves entered values without putting them in URLs.
4. Current routes never claim a real sign-out, expiry, or revocation occurred. Future E2E tests must verify stale session cannot access protected data, revocation takes effect, logout invalidates server session and cached UI, `next` cannot be external, and errors expose no token/stack/account status.
5. Keyboard-only and screen-reader flows expose labels, focus, reveal state and result status.
6. At each system viewport no horizontal overflow, clipped content, overlap or obscured focus.
7. `next` accepts same-origin relative paths only; protocol-relative, absolute, backslash and malformed values fall back to `/`.
8. No tokens, passwords, provider stack traces, account-existence clues, unsupported roles, or fake success appear in rendered output.

## 18. Assumptions, unresolved dependencies and status
Known: no auth provider, session, protected data, sign-out implementation, or roles. Assumptions: Supabase SSR may be integrated at Prompt 6 after provider project is enabled/configured. Open: absolute/idle expiry, refresh strategy, revocation guarantees, role model, cache invalidation, simultaneous tabs and support procedure. Status: documentation and generic presentation only; no session handling or route has been added.

**Research limitations:** guidance is not substitute for task-specific user testing. Supabase/Vercel connectors are off in this workspace; no provider project was inspected or changed.

## Prompt 5 extension — dedicated expiry state route
- `/session-expired` is a separate stable informational route, but it does not observe, terminate, refresh or verify a session. It says the session state is unavailable.
- `/unauthorized` similarly does not grant or deny actual access. Prompt 6 must implement every authorization check on the server and map only safe, non-enumerating states to these pages.
- The dedicated design document is `SESSION_EXPIRED_DESIGN.md`.
