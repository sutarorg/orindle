# ORINDLE

India-first direct classifieds: accounts, moderated listings with photos, search, enquiries, support and a staff console. Payments are not enabled. **Not yet launch ready**; see `docs/repair/FINAL_LAUNCH_GATES.md`.

## Run

```bash
npm ci
cp .env.example .env.local   # fill in a Supabase project; without it only public pages work
npm run dev
```

## Verify

```bash
npm run typecheck && npm run lint && npm test
npm run test:db                    # embedded PostgreSQL, no Docker
npm run build && npm run test:e2e  # test stand-ins for Auth, Storage and email
```

Set `CHROME_PATH` to use an installed browser. Setup and launch steps: `docs/repair/OWNER_ACTIONS_REQUIRED.md`.

## Guidance
- Design authority: `docs/design/ORINDAL_DESIGN_SKILL_SOURCE.md`
- Security, tests, limits, compliance: `docs/repair/`
- Status and decisions: `BUILD_STATUS.md`, `DECISIONS.md`, `ROUTE_INVENTORY.md`
- `docs/design/STAGE_6_*`, `PROMPT_6_*` and older page notes are historical.
