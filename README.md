# ORINDLE

ORINDLE is an India-first, all-category direct classifieds marketplace. The seller `/dashboard/**` preview has been retired in favor of marketplace-first routes (`/post-ad`, `/my-listings`, `/favourites`, `/enquiries`, `/profile`, `/subscription`, `/billing`, `/analytics`, `/settings`) and permanent legacy redirects. Authentication and seller pages remain unavailable previews because backend data, protected sessions, listings, storage and payment services are not connected. The separate `/admin/**` staff preview is unchanged. Stage 6 groundwork and launch blockers are recorded in `BUILD_STATUS.md`.

## Run locally

```bash
npm install
npm run dev

# Run unit tests
npm test
```

## Project guidance

- Design source: `docs/design/ORINDAL_DESIGN_SKILL_SOURCE.md`
- Operational design system: `docs/design/ORINDLE_DESIGN_SYSTEM.md`
- Public route inventory: `ROUTE_INVENTORY.md`
- Stage status and handoff: `BUILD_STATUS.md`
- Product decisions: `DECISIONS.md`
- Stage 6 research and applied decisions: `docs/design/STAGE_6_RESEARCH_AND_DECISIONS.md`
- Backend architecture and proposed API contracts: `docs/design/STAGE_6_ARCHITECTURE_AND_API.md`
- Deployment, rollback and launch gates: `docs/design/STAGE_6_DEPLOYMENT_AND_LAUNCH_GATES.md`
- Seller route migration and backend capability audit: `docs/design/SELLER_DASHBOARD_RETIREMENT_PLAN.md`

Do not add fake listings or secrets. Environment keys belong in the secure environment manager; `.env.example` is documentation only.

Admin frontend preview: the `/admin` routes are an unconnected staff-operations UI only. They are not authenticated or authorized and must not receive private data until Prompt 6 adds server-side identity, role checks, data access and audit. See `docs/design/PROMPT_6_ADMIN_HANDOFF.md`.
