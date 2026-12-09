# Orindle advertiser dashboard — Stage 3 frontend specification

8 December 2026. No reference screenshots were supplied or used. This workspace reuses the Stage 1 Poppins/color tokens and Stage 2 compact application patterns in the same Next.js application. Stage 2 is not complete; this work does not represent it as complete.

## Security and data boundary

The Stage 3 pages display no advertiser account records and are publicly accessible frontend interfaces, not authenticated dashboards. Every page visibly states this. Do not deploy with private data or connect real services until Stage 4 verifies sessions server-side, scopes data and mutations to the authenticated advertiser, enforces database and storage RLS, and prevents shared caching. UI hiding and robots directives are not security. No secrets or backend implementation in this stage.

## Structure and responsive behavior

Five primary routes: `/advertiser`, `/advertiser/profile`, `/advertiser/creatives`, `/advertiser/reports`, `/advertiser/billing`; `/advertiser/onboarding` is supporting navigation. A 240px sidebar begins at 1200px. At smaller widths a native modal drawer handles focus and Escape. Content is single column at 360px with 16px gutters, responsive cards and full-width forms; no public ad rails. Native controls, visible focus and text status are used throughout.

## States and contracts

Do not infer a membership, profile, creative or reporting status when data is not connected. All displayed values are unavailable rather than invented zeros. Local profile validation and creative file preview never save or upload. The browser checks type, size and decoding, while the trusted server in Stage 4 must revalidate file bytes, dimensions and type, image safety, destination URL, ownership and authorization. Object URLs must be revoked. Limit shown in UI is the current public creative spec (500 KB), subject to backend configuration. Only approved creatives and active paid memberships may be eligible; there is no fixed-position selector.

The $99 recurring monthly launch offer and cap of 20 are product terms, not a claim about available seats or a live subscription. Dodo checkout/portal and authenticated state are unavailable until connected. A browser return is never authoritative; verified webhooks and backend synchronization are required. Payment plus creative approval are both necessary, and actual delivery is not guaranteed.

Profile fields validate locally with actionable, associated errors; unsaved edits generate a browser unload warning. Save produces a truthful disconnected result. The creative form supports image selection, local 16:9 preview, safe HTTP(S) destination, label and alt text; preview is not an upload, approval or ad serving. Performance defines served/viewable counts and CTR without inventing metrics. The onboarding route explains the seven steps and links to existing real routes.

## Implemented 2026-12-09

Six sections (Overview, Business Profile, My Advertisement, Performance, Subscription &
Billing, Account Settings) behind a verified Supabase session, each reading only the
advertiser's own rows. Business profile and 16:9 creative submission are real server
actions; creative bytes are decoded server-side (format sniffing, 500 KB cap, exact 16:9)
and stored privately pending moderation. Checkout and the customer portal are not
rendered until Dodo Payments credentials exist — no disabled buttons.

## Remaining before live use

Hosted RLS verification with two real advertiser accounts, Dodo sandbox checkout +
webhook lifecycle, moderation UI actions (approve/reject with reason), and delivery-report
date filtering.

## Earlier handoff notes

Use typed request/result contracts with explicit ready, disconnected and error states; extend with actual API-backed loading and response semantics. Supabase SSR must verify claims server-side and apply tenant-scoped RLS to tables and Storage. Prevent public caching of private data and auth cookies. Validate URLs, media bytes, file limits and business data again server-side. Dodo hosted checkout and customer portal must be server-generated; verify signed webhooks, handle idempotency/order and never accept return URL as payment confirmation. Apply provider-verified tax, cancellation and renewal policies, and make cancellation accessible. Advertiser reports derive from the first-party event ledger only.
