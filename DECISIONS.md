# ORINDLE Decisions

| ID | Decision | Reason / evidence | Status |
|---|---|---|---|
| D-01 | Treat the supplied Universal UI Design Skill as the visual source of truth and preserve its source file. | User instruction; skill was read fully. | Accepted |
| D-02 | Build only Stage 1 public-facing routes in this turn. Auth, user/admin dashboards, legal policies, backend/payment launch are separate stages. | Six-stage execution scope. | Accepted |
| D-03 | Use Next.js App Router, TypeScript, Tailwind CSS 4 and small reusable React components. | Product stack contract; current Next App Router docs reviewed. | Implemented |
| D-04 | Keep listing results empty until a real listing source exists; do not seed demo records. | Explicit product contract and trust requirement. | Implemented |
| D-05 | Expose a configurable starter category taxonomy separately from user-generated listings. | Taxonomy config is legitimate, but final taxonomy has not been confirmed. | Provisional |
| D-06 | Pricing page contains only Free ₹0 and Premium ₹499/month, with exact listing/photo limits and benefits. | Product contract. | Implemented |
| D-07 | Disable account/post actions until auth/seller tools exist rather than sending users to routes that do not exist yet. | Keep links/actions truthful within Stage 1. | Implemented; revisit in Stage 2 |
| D-08 | Do not enable checkout or assert billing terms not yet configured; Premium activates only after verified payment. | Contract; provider and cancellation/tax/refund rules unresolved. | Implemented as unavailable |
| D-09 | Contact form API returns 503 until durable storage, Resend delivery, retries and audit handling are implemented. | Prevent false submission success; DB and email success must be distinguished. | Implemented as boundary |
| D-10 | City and city/category landing pages are noindex until meaningful live inventory and unique local context are available. | Google Search Central guidance on crawlable pagination and avoiding indexed filter/sort variations; thin location pages prohibited. | Implemented |
| D-11 | Keep routes server-rendered by default; isolate contact interaction in a client component. | App Router behavior and page-level public SEO goals. | Implemented |
| D-12 | Stage 2 adds only the seven requested auth UI routes and a separate session-state specification; auth submissions remain frontend-only and never claim success. | User scope; no provider/project configured; current Supabase SSR and Next.js security guidance. | Implemented frontend; Prompt 6 integration required |
| D-13 | Auth/callback utility pages use noindex,nofollow metadata and stay out of sitemap; auth routes omit public marketing chrome. | Google Search Central noindex guidance; account privacy and focused task UX. | Implemented |
| D-14 | Preserve only a safe same-origin relative `next` path and do not decide roles, account status, or permission in client code. | User security constraints; Next.js redirect/auth guidance. | Implemented in frontend routing; server must revalidate in Prompt 6 |
| D-15 | Stage 3 dashboard is a frontend-only preview; never fabricate account/dashboard data or claim authenticated protection. Missing integrations render unavailable, distinct from a confirmed empty query. | Explicit user scope; no session or dashboard service exists. | Implemented as preview; Prompt 6 required |
| D-16 | Reconcile dashboard spec count by producing 15 documents: all 13 enumerated routes plus shell and non-route deactivation state. | Explicit route list totals 13; with shell and deactivation, total is 15, not 14. | Implemented |
| D-17 | Listing statuses are Draft, Pending review, Active, Paused, Rejected, Expired and Removed; 10/30 active caps remain informational until backend enforcement. | Product contract and frontend-only security boundary. | Documented; server enforcement deferred |
| D-18 | Subscription UI states exact Free ₹0 and Premium ₹499/month terms but keeps checkout, activation, cancellation and billing actions unavailable. | Existing product pricing contract; provider and policy unverified. | Implemented as unavailable |
| D-19 | Dashboard deactivation is documented inside settings only; no additional route or account-state mutation is introduced. | Explicit user route constraint; lifecycle/retention policy and backend absent. | Implemented as disabled state |
