## 1. Route and page archetype
- **Route/slug:** `/grievance`
- **Page title:** Grievance Redressal
- **Archetype:** Legal contact/disclosure page
- **Indexability:** Public route, publication blocked and noindex

## 2. Audience and job-to-be-done
**Audience:** Users seeking formal complaint channel
**Primary job:** Find a verified grievance route and understand process.

## 3. User intent and entry points
Footer/contact/help.

## 4. Research evidence
| Source URL | Publisher/date | Accessed | Relevant finding | Applied design decision |
|---|---|---|---|---|
| [Regulatory Usability](https://www.nngroup.com/articles/regulatory-usability/) | Nielsen Norman Group; Jakob Nielsen, 2 Sep 2000 | 20 Dec 2026 | Legal text is web content and should be written for comprehension and evaluated with users. Guidance, not law. | Keep policy pages scannable; unavailable legal copy must not be filled with boilerplate. |
| [WCAG 2.2](https://www.w3.org/TR/WCAG22/) and [Headings and Labels](https://www.w3.org/WAI/WCAG22/Understanding/headings-and-labels.html) | W3C; WCAG Recommendation 12 Dec 2024 | 20 Dec 2026 | Descriptive headings/labels aid orientation and content relationships; criteria are testable. | Use semantic, descriptive hierarchy and test at target sizes; no conformance claim without audit. |
| [Privacy Principles](https://www.w3.org/TR/2025/STMT-privacy-principles-20250515/) | W3C TAG Statement; 15 May 2025 | 20 Dec 2026 | Privacy design should support transparency, purpose clarity and minimization. Guidance, not law. | Do not claim collection, purposes, retention, recipients or choices not verified in product. |
| [DPDP Act 2023](https://www.meity.gov.in/static/uploads/2024/06/2bf1f0e9f04e6fb4f8fef35e82c42aa5.pdf), [Commencement G.S.R. 843(E)](https://www.meity.gov.in/static/uploads/2025/11/c56ceae6c383460ca69577428d36828b.pdf), and [DPDP Rules 2025 G.S.R. 846(E)](https://www.meity.gov.in/static/uploads/2025/11/53450e6e5dc0bfa85ebd78686cadad39.pdf) | Government of India / MeitY; Act 2023, notifications 13 Nov 2025 | 20 Dec 2026 | Act and Rules have staged commencement; full Rules and corrigendum/current applicability have not been independently reviewed for legal conclusions. | Record law/counsel review as a blocker; do not claim ORINDLE compliance or legal applicability. |
| [Consumer Protection (E-Commerce) Rules, 2020](https://consumeraffairs.nic.in/theconsumerprotection/consumer-protection-e-commerce-rules-2020) | Department of Consumer Affairs; official listing | 20 Dec 2026 | Official page lists an attached rules PDF; direct PDF extraction failed (HTTP 500), so the primary text and applicability are not verified here. | Do not state grievance obligations/timelines or make legal conclusions; owner/counsel must verify. |

## 5. Information architecture and page hierarchy
Prominent unavailable status; no fabricated officer/contact/timeline; contact form limitation visible.

## 6. Layout composition
Status → explicit no verified contact/process → help/contact service limitation. The shell’s 1240px maximum container and source tokens remain authoritative.

## 7. Design tokens and component use
Use `docs/design/ORINDLE_DESIGN_SYSTEM.md`: Plus Jakarta Sans, forest 950–800, lime as a restrained primary accent, white/neutral surfaces, text hierarchy, 4px spacing base, rounded surfaces, fine borders, restrained shadows, 160–220ms motion, reduced-motion support. No new visual language.

## 8. Component inventory
- Shared site chrome and skip link.
- `LegalUnavailablePage` for policy routes, or `SystemStatePage` / error-boundary controls for system routes.
- No fabricated data/provider artifacts; error boundaries render safe recovery UI.

## 9. Content and UX writing
Use short, literal, non-legal-advice wording; state what ORINDLE can and cannot verify. Do not display placeholder policy clauses. Do not present this page as legal advice or an adopted policy.

## 10. Primary/secondary/destructive actions
- **Primary:** No legal acceptance or submission action; navigation only.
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
Clearly label the document unavailable. Do not imply consent, policy acceptance, processing practices, rights workflow or a live grievance channel.

## 15. Data and API dependencies
No policy CMS or legal data API. The only confirmed product facts are India-first direct classifieds, buyers browse/contact free, no sale commission, Free ₹0 and Premium ₹499/month, with Premium only after verified payment. The contact API returns 503. All other page-specific facts remain unknown.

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
- **Unresolved:** Publication is blocked until the complete owner-fact and counsel checklist is resolved in `docs/design/LEGAL_PUBLICATION_BLOCKERS.md`.
- **Status:** Frontend information/recovery scaffold implemented; legal approval and production behavior are not implemented or verified. Not launch-ready.
