# Subscriptions — Page Design Specification

## 1. Route and page archetype
- Route/slug: `/admin/subscriptions`
- Page title: Subscriptions
- Archetype: Private staff operations / queue or configuration view
- Indexability (public/private/noindex): Private; `noindex,nofollow,noarchive,nosnippet`; page metadata is not an access control.

## 2. Audience and job-to-be-done
Billing-authorized operator; inspect provider-confirmed subscription state and payment period. Stage 4 renders an explicit access-unavailable preview. No real staff role or data access is present.

## 3. User intent and entry points
Operations overview; user/payment detail. Useful exits retain the section navigation, breadcrumb, and return-to-list link when a detail route applies. Direct route entry must present the same honest access state, not infer permission from navigation.

## 4. Research evidence
| Source URL | Publisher/date | Accessed | Relevant finding | Applied design decision |
|---|---|---|---|---|
| [10 Usability Heuristics Applied to Complex Applications](https://www.nngroup.com/articles/usability-heuristics-complex-applications/) | Nielsen Norman Group; 15 Aug 2021 | 20 Dec 2026 | Complex workflows need clear progress, familiar concepts and backtracking | preserve context and require reasoned reversible steps where possible |
| [Logging Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html) | OWASP Cheat Sheet Series; date not shown | 20 Dec 2026 | Logging should serve operational/security needs while avoiding excessive sensitive collection | proposed audit records outcomes/reasons/correlation, excludes secrets and minimizes personal data |
| [How to think about data security in Next.js](https://nextjs.org/docs/app/guides/data-security) | Next.js documentation | 20 Dec 2026 | Recommends server-only data access, authorization checks and minimal DTOs | proposed Prompt 6 data-access boundary and minimal records |
| [Web Content Accessibility Guidelines (WCAG) 2.2](https://www.w3.org/TR/WCAG22/) | W3C Recommendation, 12 Dec 2024 | 20 Dec 2026 | Normative accessibility criteria | as target; no conformance audit is claimed |

## 5. Information architecture and page hierarchy
Contract reminder; search and verified records; provider state; periods/cancellation outcome. Followed by the page-specific unavailable panel, relevant disabled action notices, privacy/access boundary and route footer. No numerical summaries, table rows or status claims are rendered in the absence of an authorized query.

## 6. Layout composition
Desktop: compact fixed-width navigation rail beside a fluid, max-1600px application frame; content aligns to the main column with explicit page heading and dense, grouped operations content. Tablet: persistent topbar and collapsible navigation; content remains a single readable column. Mobile: full-width reading order, two-column shortcut/list cards only where text fits, and stacked action/record content. The access-state card remains primary and cannot be mistaken for a data table.

## 7. Design tokens and component use
Reuse supplied ORINDLE tokens: forest 950/900/850, lime 500/100, neutral 50/100/200, text 900/600/500; Plus Jakarta Sans; 8–16px control radii, 12–16px panels, existing shadows and 200ms token motion. Lime is an accent, never small text on white. Status always has text; no unverified green healthy/success state. Do not introduce a parallel admin brand.

## 8. Component inventory
- `AdminShell`: persistent workspace identity/navigation, private route semantics, focusable skip link and boundary notice.
- Page-specific hierarchy: FinancialRecordTable; INR formatting; separate source/freshness and unavailable state.
- `UnavailablePanel`: says access/integration is not configured; explicitly says not an empty result.
- `AdminActionNotice`: disabled controls only where relevant; action reason is explained adjacent to the control.
- Semantic table/card/list primitives are not populated without authorized real records.

## 9. Content and UX writing
Use concise factual language and separate unknown, not configured, forbidden, service failure, partial and confirmed-empty states. Never use fake demo content, zero counts, sample staff identities, unverified queue urgency/SLA, false success or healthy status. Only a verified server/provider event can confirm Premium activation; no renewal/cancellation terms are invented.

## 10. Primary/secondary/destructive actions
Primary navigation and read-only links may work. No cancellation/plan change. Future operation must use verified provider lifecycle, explicit policy/confirmation, idempotency and audit. There is no connected staff capability or backend action in Stage 4. Future writes require server-side capability checks, input validation, confirmation/reason proportional to risk, freshness/version conflict handling, idempotency where retried, actual result feedback, and audit record. Destructive/financial actions remain disabled until policy and integrations are approved.

## 11. Interaction states
- Default: this page's static structure and unavailable/access notice.
- Hover/focus/active: visible focus ring, link hover; active navigation is indicated in text context and `aria-current`.
- Loading: reserved for a real request with an announced state; no indefinite decorative spinner.
- Success: only a confirmed server result plus audit reference; none can occur here.
- Error/unavailable: current state; identify missing staff/API dependency without claiming the resource is empty.
- Empty: render only after an authorized successful query explicitly returns zero records.
- Partial/stale: show missing sections and source freshness separately; never silently omit.
- Permission denied/expired: distinct typed server states and safe sign-in/recovery route when implemented.
- Disabled action: explanatory text/title and no mutation or simulated submission.

## 12. Responsive behavior
Desktop at 1440×900 and 1280×800: persistent navigation, roomy table column widths, no horizontal page overflow. 1024×768: compact rail and fluid main column. 768×1024: navigation becomes keyboard-operated disclosure; data rows reflow to labelled cards if needed. 390×844 and 360×800: one-column detail/state content, full-width controls, two-column shortcuts only if labels remain legible, visible menu and access state. No hover-only action, clipped text or horizontal scrolling for the whole app. Browser viewport validation remains outstanding.

## 13. Accessibility
Use banner, navigation, main and contentinfo landmarks; one H1; nested heading order; labeled nav groups; descriptive links; `aria-current=page`; skip link; native disclosure button with `aria-expanded`/`aria-controls`; visible keyboard focus and sensible DOM order. Disabled controls explain why. Announce actual dynamic feedback with appropriate status/alert semantics. Respect reduced motion; never convey state with color alone; maintain contrast and target sizes. Modal patterns must follow WAI-ARIA APG if later added (focus entry/containment/restoration). WCAG 2.2 AA is a target only; no audit or conformance claim has been completed.

## 14. Trust, privacy and ethical conversion
Limit records to the staff purpose and capability. Never expose payment secrets, credentials, unnecessary personal data, reporter identity or full message text in a list without explicit need. Moderation: allegations are not findings; support notice, accessible appeal, reason and review history. Payment: no commission; Free ₹0, Premium ₹499/month, active only after verified payment; no provider is assumed. A private/noindex URL is not security; client navigation visibility is not authorization.

## 15. Data and API dependencies
**Confirmed:** this repo has no admin identity, staff session, API, live data source, payment integration, or probe service. `lib/admin-contracts.ts` defines proposals only.

**Proposed, not deployed:** Proposed `GET /api/admin/subscriptions`; AdminSubscriptionRow from reconciled server ledger; Free ₹0, Premium ₹499/month, activation only verified payment; provider unresolved. Use bounded cursor pagination, allowlisted search/sort/filter, minimal DTO projection, server-side authorization for every request, freshness/source, privacy redaction and explicit typed failure/empty states. Prompt 6 handoff: [`PROMPT_6_ADMIN_HANDOFF.md`](../PROMPT_6_ADMIN_HANDOFF.md).

## 16. SEO and metadata
Page title is specific to staff task, description is factual and makes preview/unavailability clear. `noindex,nofollow,noarchive,nosnippet`; omit from public sitemap and use no public structured data/canonical. `robots` metadata only signals indexing preference; it does not authenticate or protect records. Do not include record IDs, user data, support content or secrets in metadata.

## 17. Acceptance criteria and test scenarios
1. Requested route resolves and uses the shared ORINDLE staff shell without public header/footer.
2. Route has one meaningful H1 and page-specific task structure.
3. Explicit unavailable state communicates lack of staff/API access and distinguishes it from confirmed-empty data.
4. No fake data, operational totals, user records, success results or healthy status render.
5. Search/filter/action controls do not falsely work; any unavailable action is disabled with an adjacent reason.
6. Navigation links, active route, detail return path and mobile disclosure work with keyboard and assistive semantics.
7. Private metadata excludes this surface from indexing; server authorization is explicitly still required.
8. Test future contract handling for authorized empty, ready, partial/stale, service unavailable, forbidden, expired, validation error, concurrency conflict and successful audited result.
9. Review at 1440×900, 1280×800, 1024×768, 768×1024, 390×844 and 360×800; test keyboard, focus, zoom/reflow and reduced motion. Automated production checks are recorded separately; browser visual/accessibility QA is not claimed unless completed.

## 18. Assumptions, unresolved dependencies and status
- **Known:** ORINDLE is India-first direct classifieds, with no sale commission; Free ₹0, Premium ₹499/month and Premium only after verified payment. No admin integration exists in this branch at implementation start.
- **Proposed:** all endpoints, DTOs and capability identifiers in source/docs.
- **Unresolved:** staff identity/provider, role matrix, data schema/service, policies/appeals, audit/retention, billing provider, support/CMS integrations, probe ownership and applicable legal review.
- **Status:** frontend-only preview; not launch-ready and no authorization boundary. Prompt 6 must complete server-side access control, data/actions, tests, responsive browser review and accessibility audit.

- **Addendum 2026-12-22 (Razorpay):** `/admin/subscriptions` renders real subscription rows under `admin.subscriptions.read`: provider subscription id, plan binding, mode, status (incl. `authenticated`/`past_due`/`cancelled`), current period, cancel-at-period-end, checkout-verified and recon timestamps. Provider truth arrives only via webhook/reconciliation; the page never infers payment from browser state.
