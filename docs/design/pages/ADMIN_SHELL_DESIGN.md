# Admin Shell — Page Design Specification

## 1. Route and page archetype
- Route/slug: Shared shell on all requested `/admin` routes; overview entry `/admin`.
- Page title: ORINDLE staff operations
- Archetype: Private responsive staff workspace shell
- Indexability (public/private/noindex): Private; every route is `noindex,nofollow,noarchive,nosnippet`; not an authorization mechanism.

## 2. Audience and job-to-be-done
Staff who have already authenticated and been authorized by a future server integration need to recognize the operations workspace, move between staff tasks, retain context and understand access/data state. In this stage there is no such identity/session/API; the shell is only a frontend preview and says access is unavailable.

## 3. User intent and entry points
Future staff workspace entry is `/admin`; route destinations group marketplace, business, care/content and platform operations. Breadcrumb returns to overview/section. The mobile navigation disclosure opens/closes the same links and exposes its expanded state. Do not implement a fake login, staff profile menu or role-dependent nav.

## 4. Research evidence
| Source URL | Publisher/date | Accessed | Relevant finding | Applied design decision |
|---|---|---|---|---|
| [10 Usability Heuristics for User Interface Design](https://www.nngroup.com/articles/ten-usability-heuristics/) | Nielsen Norman Group; 24 Apr 1994, reviewed 30 Jan 2024 | 20 Dec 2026 | System status, consistency, user control and error prevention are core usability heuristics. | Always label the workspace and its missing session/API; keep links predictable and avoid fake success.
| [10 Usability Heuristics Applied to Complex Applications](https://www.nngroup.com/articles/usability-heuristics-complex-applications/) | Nielsen Norman Group; 15 Aug 2021 | 20 Dec 2026 | Complex tasks benefit from meaningful feedback and the ability to backtrack. | Persistent section links, current-page indicator and detail breadcrumbs preserve orientation.
| [Disclosure (Show/Hide) Pattern](https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/) | W3C WAI-ARIA APG; date not shown | 20 Dec 2026 | A disclosure uses a button, keyboard activation and exposed expanded/collapsed state. | Use a text-labelled button with `aria-expanded` and `aria-controls` for mobile navigation.
| [WCAG 2.2](https://www.w3.org/TR/WCAG22/) | W3C Recommendation; 12 Dec 2024 | 20 Dec 2026 | WCAG provides measurable accessibility criteria, including focus and target-size requirements. | Provide landmarks, visible focus, non-color state and responsive keyboard operation; target only, no audit claim.
| [How to think about data security in Next.js](https://nextjs.org/docs/app/guides/data-security) | Next.js; documentation accessed 20 Dec 2026 | 20 Dec 2026 | Server-only data access and server authorization are needed; UI visibility is not a data boundary. | Handoff states shell navigation and noindex are not authorization; Prompt 6 must gate reads/mutations server-side.

## 5. Information architecture and page hierarchy
Top header: ORINDLE wordmark/Operations label, persistent “Staff access unavailable” state, frontend-preview notice and mobile menu button. Workspace frame: grouped section navigation, small access-boundary explainer, breadcrumb, page-specific H1/body, page-specific content and state, private route footer. No staff avatar/name/role, environment badge claiming production, logout or unverified notifications.

## 6. Layout composition
Wide desktop: sticky forest header; white 256px left navigation beside a fluid neutral page area, max 1600px frame. Main content uses compact operational density, not promotional hero spacing. Tablet: the nav becomes a topbar disclosure; page content stays fluid. Mobile: full-width page, visible status and menu, stacked content and footer. Include a skip link to main. Shell does not overlay a modal or obscure focus.

## 7. Design tokens and component use
Reuse existing CSS variables from `app/globals.css`: forest 950 `#032D23`, forest 900 `#063B2D`, forest 850 `#084735`, lime 500 `#8AED4F`, lime 100 `#E8F9E6`, neutral 50/100/200 and text 900/600/500; Plus Jakarta Sans; existing motion/reduced-motion rules; 8–16px controls and 12–16px card radii. White/nav background and forest/lime accent preserve the established ORINDLE visual identity. No new brand colors/system.

## 8. Component inventory
- `AdminShell`: layout, brand, workspace identity, breadcrumb, footer, skip link and sidebar.
- `AdminNavigation`: labeled sections and links with `aria-current=page`; admin routes are not access-controlled here.
- `AdminMenuButton`: visible mobile disclosure control with truthful expanded state.
- `AdminAccessNotice`: persistent text indicating no staff session or admin API.
- Main page slot: one route-specific page heading and content region.

## 9. Content and UX writing
Use “Staff access unavailable” and “Frontend preview · no admin session connected.” Say that client navigation visibility is not authorization. Do not describe the viewer as logged in, do not invent role, build version, data environment, queue count, last update, healthy status, access-request process, logout or permission. Link titles reflect destinations; page state copy is supplied by each page spec.

## 10. Primary/secondary/destructive actions
Navigation links and menu open/close are functional. No data action is provided by the shell. Future logout is out of scope until a real session lifecycle exists. Hide a link based on role only as a usability measure after roles exist; still enforce access on every server route and request. No privileged operation is triggered from the shell.

## 11. Interaction states
- Desktop: nav always visible; current route highlighted and marked `aria-current`.
- Mobile collapsed: nav removed from interaction tree by CSS display none; button shows “Menu,” `aria-expanded=false`.
- Mobile expanded: nav visible with the same links; button shows “Close menu,” `aria-expanded=true`; selecting link closes the disclosure.
- Hover/focus: visual hover and high-contrast `:focus-visible`; keyboard focus never clipped.
- Current stage identity: persistent unavailable state. No loading, permission success or sign-out state is faked.
- Future session expiry/forbidden should be handled by a server-authenticated route state, not inferred from the shell.

## 12. Responsive behavior
1440×900 and 1280×800: full navigation rail with dense categorized links. 1024×768: reduced rail width and fluid content, no hidden controls. 768×1024: nav disclosure at the top, scrollable page; expanded navigation remains reachable. 390×844 and 360×800: sticky 62px header, clearly visible text menu and access indicator, single-column content, no horizontal page overflow. The rail scrolls independently only while open. Browser viewport QA is not yet complete.

## 13. Accessibility
Use header/banner, named nav landmarks (group headings), main with `tabIndex=-1`, footer/contentinfo and skip link. The mobile menu is a native button with text, `aria-expanded` and `aria-controls`; it is not a modal, so do not trap focus or claim `aria-modal`. `aria-current=page` identifies current link; heading sequence belongs to the page slot. Keep focus visible, preserve normal Tab order, support Escape only if a deliberate close behavior is added (currently click/keyboard button closes), and ensure focus remains meaningful when a link navigation occurs. Meet contrast and target sizes; reduce animation under user preference. WCAG 2.2 AA is an intended target, not verified conformance.

## 14. Trust, privacy and ethical conversion
No personal or operational information appears in the shell. Access notice is prominent and not a deceptive “preview” excuse for showing fake data. `noindex` is crawler guidance only. A private URL requires authentication and authorization in backend/server layers. Avoid a green shield/check or visual style that suggests security is in place.

## 15. Data and API dependencies
No shell data is fetched. Page registry and capability names are proposed display metadata in `lib/admin-pages.ts` and `lib/admin-contracts.ts`, not verified staff grants. Prompt 6 must source a server-verified session, authorize each read/mutation independently, return minimal DTOs, test deny paths, and implement audit and expiry. Existing middleware does not implement admin authorization.

## 16. SEO and metadata
Admin segment sets factual private metadata with `index:false`, `follow:false`, `noarchive`, and `nosnippet`; public sitemap contains no admin URLs. No canonical/schema markup. This does not prevent direct access or replace server authorization.

## 17. Acceptance criteria and test scenarios
1. Every admin route shares one consistent ORINDLE operations frame and suppresses public header/footer.
2. Header says access unavailable; no identity/session is implied.
3. At desktop, navigation is grouped and current-page state announced.
4. At mobile, visible menu button opens/closes, keyboard activation works, expanded state is exposed, and selection navigates.
5. Skip link reaches main; focus is visible and not hidden by sticky header.
6. Admin routes are noindex and omitted from sitemap; explicitly test that this is not treated as auth.
7. Existing public/auth/seller-dashboard routes retain their previous chrome and behavior.
8. Check all requested viewports 1440×900, 1280×800, 1024×768, 768×1024, 390×844, 360×800; keyboard/screen-reader and reduced motion. Visual/browser QA remains outstanding in this stage.

## 18. Assumptions, unresolved dependencies and status
- **Known:** no staff session, role system, API or admin authorization integration exists; `SiteChrome` is separately adjusted to omit public chrome on `/admin`.
- **Proposed:** nav groupings, capability names, role-aware information architecture.
- **Unresolved:** identity provider, staff role/capability matrix, access recovery, product security review, API/data services and audit system.
- **Status:** frontend shell is a visual operations preview only, not a secure admin console and not launch-ready. Prompt 6 must implement and verify server-side authorization before any data is exposed.
