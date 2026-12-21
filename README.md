# ORINDLE

ORINDLE is an India-first, all-category direct classifieds marketplace. The existing public site, auth, dashboard, admin and legal surfaces are primarily frontend previews; backend data, protected auth, seller tools and payment flows are not connected. Stage 6 adds documented architecture/security contracts and a tested integer-paise money boundary, but does not claim launch readiness.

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

Do not add fake listings or secrets. Environment keys belong in the secure environment manager; `.env.example` is documentation only.

Admin frontend preview: the `/admin` routes are an unconnected staff-operations UI only. They are not authenticated or authorized and must not receive private data until Prompt 6 adds server-side identity, role checks, data access and audit. See `docs/design/PROMPT_6_ADMIN_HANDOFF.md`.
