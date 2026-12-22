# Security model (2026-12-22)

## Trust boundaries
- The browser talks only to this app. It never holds a Supabase key or calls Supabase directly, so session cookies are httpOnly.
- Identity comes from `auth.getUser()` (verified by the auth server) on every request. Middleware refreshes cookies and sets CSP; it is **not** an authorization boundary.
- Reads and user writes run in PostgreSQL as `anon`/`authenticated` with the verified `sub`, so RLS applies. Writes are only through `SECURITY DEFINER` functions; clients have no table INSERT/UPDATE/DELETE grants.
- Service-connection functions (`private.*`) are used for uploads, tickets, views, contact reveal, rate limits, outbox, expiry and payment events.
- Staff: separate `staff_members` + `role_capabilities`. Checked in the page and again inside SQL. First staff member is granted out of band with `supabase/scripts/grant-staff.sql`.
- Photos: private bucket, re-encoded to WebP (metadata stripped), random names, served by `/media/[id]` after an RLS check.

## Threats and controls
| Threat | Control | Evidence |
|---|---|---|
| Cross-user access | RLS, no write grants, ownership checks | DB test "two users" |
| Privilege escalation | no grants on staff tables; capability checks | DB tests; browser: non-staff refused |
| Unreviewed content going public | state machine; new photo/edit returns to review or draft | DB tests (a bypass via pause/suspend/deactivate + resume was found and fixed) |
| Quota/photo races | advisory locks, unique position 0-4 | concurrent DB tests |
| CSRF | SameSite=Lax; Next action origin check; explicit origin check on POST handlers | browser: cross-site contact 403 |
| Open redirect | `safeReturnPath`; auth query sanitising | unit + browser tests |
| Account enumeration | neutral register/reset/resend replies | code review only |
| Abuse | database-backed rate limits (auth, saves, enquiries, reports, tickets, reveal, uploads) | mostly code review |
| Forged email events | Svix HMAC, 5-minute window, dedupe | dedupe tested; signature path not tested |
| Payment forgery | no provider or payment webhook exists; DB function checks amount, account, order, idempotency | DB test |
| Audit tampering | triggers reject update/delete | DB test (a database owner can still disable triggers) |

## Open items
- **Not verified against hosted Supabase** (Auth, Storage, pooler, grants). Run the two-user and staff tests there before launch.
- No MFA enrolment UI. `app.require_aal2` can demand aal2 for staff writes, but turning it on now would lock staff out. **High priority before launch.**
- Rate limits trust `x-real-ip` / `x-forwarded-for`; correct only behind a proxy that overwrites them.
- `public.public_profiles` is an owner-rights view by design (safe columns only); Supabase's linter will flag it.
- `style-src` allows inline styles. No penetration test. No malware scanning of uploads (images are re-encoded).
- Orphaned objects of deleted/archived listings are not swept.
