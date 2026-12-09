# Orindle admin frontend specification — Stage 2

8 December 2026. No visual reference screenshots were supplied or used; design follows the written brief and `DESIGN_SYSTEM.md`.

## Integration and security boundary

One Next.js app, shared Poppins and color tokens. Public routes retain their shell; `/admin` uses a separate workspace shell. The admin UI contains no real records or secrets. It is a publicly accessible frontend preview, **not a secured private dashboard**: no authorization exists until Stage 4. Never deploy it with private data until server-side authentication, role authorization, RLS, cache controls and audit logging are implemented and tested. A visible warning appears on every admin page.

## Layout

At 360px a single column, 16px gutters, top bar and native modal navigation drawer; 768–1199px a drawer and responsive cards; 1200px and wider a 248px persistent sidebar with a 1440px max workspace. Shared Poppins, white cards, pale grey canvas, blue active state and clear focus. Eight primary sections exactly, ordered as requested. Dialog focus and Escape use browser-native modal behavior.

## Data and actions

Metrics, lists and charts show source-specific integration-required states, never fabricated counts. Actions requiring persistence are unavailable and explained, not simulated. Local UI actions such as tabs, file validation, and clipboard provide actual local outcomes and do not claim backend success. File validation is preliminary only; Stage 4 must revalidate on a trusted server, enforce exact ten records, provenance, duplicates, rights, authorization and transactional import. Static prompt text must not imply historical memory was fetched. Stage 4 provides a real versioned master prompt with live editorial memory before it can be copied as a complete production prompt.

## Sections

Overview: source-separated reporting and setup. Articles: list and editorial workflow integration state. AI Studio: exactly ten full packages, optional media up to ten per session, external workflow, preliminary file checks, prompt and memory dependencies. Advertising: capacity, moderation, rotation/comfort and placements tabs. Analytics: GA4 and first-party ledger distinctly labeled. SEO: Search Console, indexing, audits, clusters and refresh. Earnings: MRR distinct from cash and profit; launch arithmetic explicit. Settings: publication, editorial, advertising, integrations, legal and security.

## Dependencies for Stage 4

Typed interfaces must return explicit disconnected, loading, error and actual data states. Supabase SSR, server-side owner role verification and RLS protect every admin read/mutation and storage operation; never rely on a UI lock, proxy, or hidden link. Dodo-confirmed events and first-party ad ledger underpin financial and delivery reports; GA4 and Search Console remain separate. Sensitive settings require strong confirmation/re-authentication and audit log. No fake success or provisioned credentials.
