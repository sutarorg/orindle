# Orindle admin frontend specification — Stage 2

8 December 2026. No visual reference screenshots were supplied or used; design follows the written brief and `DESIGN_SYSTEM.md`.

## Integration and security boundary

One Next.js app, shared Poppins and color tokens. Public routes retain their shell; `/admin` uses a separate workspace shell. The admin UI contains no real records or secrets. It is a publicly accessible frontend preview, **not a secured private dashboard**: no authorization exists until Stage 4. Never deploy it with private data until server-side authentication, role authorization, RLS, cache controls and audit logging are implemented and tested. A visible warning appears on every admin page.

## Layout

At 360px a single column, 16px gutters, top bar and native modal navigation drawer; 768–1199px a drawer and responsive cards; 1200px and wider a 248px persistent sidebar with a 1440px max workspace. Shared Poppins, white cards, pale grey canvas, blue active state and clear focus. Eight primary sections exactly, ordered as requested. Dialog focus and Escape use browser-native modal behavior.

## Data and actions

Metrics, lists and charts show source-specific integration-required states, never fabricated counts. Actions requiring persistence are unavailable and explained, not simulated. Local UI actions such as tabs, file validation, and clipboard provide actual local outcomes and do not claim backend success. File validation is preliminary only; Stage 4 must revalidate on a trusted server, enforce exact ten records, provenance, duplicates, rights, authorization and transactional import. Static prompt text must not imply historical memory was fetched. Stage 4 provides a real versioned master prompt with live editorial memory before it can be copied as a complete production prompt.

## Sections

Overview: live counts with source-separated revenue definitions. Articles: searchable, filterable, paginated library from Supabase. AI Studio: Master Prompt (versioned, copy with live context) and the ten-article import wired to the real endpoint. Advertising: capacity, moderation queue and rotation rules. Analytics: first-party ad ledger only (served/viewable/clicked/skipped, no third-party product). SEO: internal checks over the published archive. Earnings: MRR distinct from cash and profit, launch arithmetic explicit. Settings: publication, advertising settings, services and security. See `REPAIR_AUDIT.md` for what shipped on 2026-12-09.

## Dependencies for Stage 4

Implemented: Supabase SSR identity verification plus the `admin` role from `user_roles` in the admin layout; server-only `admin/data.ts` read models; `no-store` on every admin API response; private no-data states instead of fabricated figures. Still required before live use: hosted RLS tests with real JWTs, Dodo-confirmed payment records for the cash/MRR split, a re-authentication step for sensitive settings, and audit-log writes on every mutation other than the prompt save (already logged). No fake success anywhere.
