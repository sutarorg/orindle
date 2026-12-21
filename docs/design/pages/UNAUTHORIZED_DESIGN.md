## 1. Route and page archetype
- **Route/slug:** `/unauthorized`
- **Page title:** Unauthorized / access cannot be verified
- **Archetype:** Private or protected-action recovery
- **Indexability:** Noindex / nofollow

## 2. Audience and job-to-be-done
**Audience:** Signed-in user whose requested permission check cannot be performed.
**Primary job:** Understand that access was not granted/verified and safely return or sign in.

## 3. User intent and entry points
An internal route, expired session, or a stale external link. Do not reveal resource existence or role requirements.

## 4. Research evidence
| Source URL | Publisher/date | Accessed | Relevant finding | Applied design decision |
|---|---|---|---|---|
| [10 Usability Heuristics for User Interface Design](https://www.nngroup.com/articles/ten-usability-heuristics/) | Nielsen Norman Group; Jakob Nielsen, 24 Apr 1994; last reviewed 30 Jan 2024 | 20 Dec 2026 | Visibility of system status, user control, error prevention and recovery are general interaction heuristics, not product evidence. | State uncertainty clearly and offer safe navigation without implying a backend result. |
| [WCAG 2.2](https://www.w3.org/TR/WCAG22/) and [Headings and Labels](https://www.w3.org/WAI/WCAG22/Understanding/headings-and-labels.html) | W3C; WCAG Recommendation 12 Dec 2024 | 20 Dec 2026 | Descriptive headings/labels support orientation; requirements need testing in the actual UI. | Use clear H1/status language and preserve semantic structure; no conformance claim. |
| [Understanding Status Messages, SC 4.1.3](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html) | W3C WAI; WCAG 2.2 Understanding page | 20 Dec 2026 | Status updates that do not move focus need programmatic semantics for assistive technologies. | Future dynamic outcomes must be announced; these static pages do not change user or provider state. |
| [Next.js error.js](https://nextjs.org/docs/app/api-reference/file-conventions/error), [not-found.js](https://nextjs.org/docs/app/api-reference/file-conventions/not-found), and [unauthorized.js](https://nextjs.org/docs/app/api-reference/file-conventions/unauthorized) | Next.js App Router documentation; accessed 20 Dec 2026 | 20 Dec 2026 | Error boundaries and not-found conventions support recovery; unauthorized convention was marked experimental in inspected docs. | Use App Router error boundaries and static status pages; authorization remains server-side and unimplemented. |

## 5. Information architecture and page hierarchy
System-state hero → plain explanation → sign-in/home/help actions.

## 6. Layout composition
Centered single-column status card; no private chrome or records. The shell’s 1240px maximum container and source tokens remain authoritative.

## 7. Design tokens and component use
Use `docs/design/ORINDLE_DESIGN_SYSTEM.md`: Plus Jakarta Sans, forest 950–800, lime as a restrained primary accent, white/neutral surfaces, text hierarchy, 4px spacing base, rounded surfaces, fine borders, restrained shadows, 160–220ms motion, reduced-motion support. No new visual language.

## 8. Component inventory
- Shared public chrome except the root global error fallback, which renders its own page.
- `SystemStatePage` for static statuses; native links and explicit retry button in error boundaries.
- No provider badges, fake progress indicators, transaction data or unverified status widgets.

## 9. Content and UX writing
Use short, literal, non-legal-advice wording; state what ORINDLE can and cannot verify. Do not claim a backend, account, listing, email, maintenance, rate-limit or payment outcome that was not verified.

## 10. Primary/secondary/destructive actions
- **Primary:** Safe recovery action only; no mutation is performed.
- **Secondary:** Related help or a stable public route.
- **Destructive:** None.
- **Authorization:** Public, non-sensitive status text only. Authentication/authorization is not performed by this route.

## 11. Interaction states
Default informational state, keyboard focus, active links and narrow-screen layout. No loading/success state unless a future server contract supplies a verified result. Errors use the global boundary; no form state or fabricated empty results.

## 12. Responsive behavior
Use fluid spacing and one reading order at desktop, laptop, tablet portrait/landscape and mobile. Target viewport checks: 1440×900, 1280×800, 1024×768, 768×1024, 390×844 and 360×800. Avoid horizontal overflow; action links wrap/stack on compact screens. These are requirements, not completed QA.

## 13. Accessibility
One descriptive H1, ordered headings, semantic landmarks, readable text, meaningful link names, keyboard access, visible focus, reduced motion and status conveyed in text. WCAG 2.2 AA is a target only; no audit or conformance claim is made.

## 14. Trust, privacy and ethical conversion
Use neutral state language; do not pressure a repeat transaction, expose tokens, leak private data or imply a verified outcome.

## 15. Data and API dependencies
No API integration for this state. It is static explanatory UI only; no account, listing, email, service health, rate-limit or payment state is read or changed.

## 16. SEO and metadata
Unique descriptive metadata with `noindex,nofollow` while copy/state is unavailable. Exclude from sitemap. Do not emit structured data, canonical policy assertions, or claim public policy publication.

## 17. Acceptance criteria and test scenarios
1. Route renders the correct H1 and route-specific uncertainty.
2. No fake legal text, user record, status, email delivery, provider outcome, retry timer or transaction success appears.
3. Navigation targets existing routes; keyboard focus is visible.
4. At all six target viewports, no page-level horizontal overflow or clipped action.
5. Metadata is noindex and route is absent from sitemap.
6. Automated build/type/lint and HTTP route checks pass; browser, responsive and screen-reader verification remains separate and unclaimed.

## 18. Assumptions, unresolved dependencies and status
- **Known:** The current frontend has no connected auth, email, listing, payment or policy CMS services; contact API is a 503 boundary. Existing product facts are preserved.
- **Unresolved:** Backend state contract and responsible service owner are not supplied.
- **Status:** Frontend information/recovery scaffold implemented; legal approval and production behavior are not implemented or verified. Not launch-ready.
