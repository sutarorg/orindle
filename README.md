# ORINDLE

ORINDLE is an India-first, all-category direct classifieds marketplace. Stage 1 includes the public website frontend and truthful empty states; backend data, auth, seller tools and payment flows are not connected yet.

## Run locally

```bash
npm install
npm run dev
```

## Project guidance

- Design source: `docs/design/ORINDAL_DESIGN_SKILL_SOURCE.md`
- Operational design system: `docs/design/ORINDLE_DESIGN_SYSTEM.md`
- Public route inventory: `ROUTE_INVENTORY.md`
- Stage status and handoff: `BUILD_STATUS.md`
- Product decisions: `DECISIONS.md`

Do not add fake listings or secrets. Environment keys belong in the secure environment manager; `.env.example` is documentation only.

Admin frontend preview: the `/admin` routes are an unconnected staff-operations UI only. They are not authenticated or authorized and must not receive private data until Prompt 6 adds server-side identity, role checks, data access and audit. See `docs/design/PROMPT_6_ADMIN_HANDOFF.md`.
