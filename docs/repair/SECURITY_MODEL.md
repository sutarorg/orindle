# Security model (2026-12-22)

## Trust boundaries
- The browser talks only to this app. It never holds a Supabase key or calls Supabase directly, so session cookies are httpOnly.
- Identity comes from `auth.getUser()` (verified by the auth server) on every request. Middleware refreshes cookies and sets CSP; it is **not** an authorization boundary.
- Data connections use two least-privilege roles: `orindle_app` (user traffic, with the caller's verified identity in JWT claims) and `orindle_worker` (scheduled work with the extra grants it needs). `anon`/`authenticated` keep access only to `security.*`; they have no table or column grants. Data writes are only through `SECURITY DEFINER` functions.
- Service-connection functions (`private.*`) are used for uploads, tickets, views, contact reveal, rate limits, outbox, expiry, erasure, the worker lease and payment events.
- Staff: separate `staff_members` + `role_capabilities`. Checked in the page (`requireCapability`) and again inside SQL (`private.require_cap`). Every staff page and action additionally requires a verified second factor: the app redirects to `/mfa`, and SQL raises `ORD:mfa_required` when the owner turns on `app.require_aal2`. The first staff member is granted out of band with `supabase/scripts/grant-staff.sql`.
- Photos: private bucket, re-encoded to WebP (metadata stripped), random names, served by `/media/[id]` after an RLS check.
- Client IP is read only from a header a hosting edge is known to overwrite (`TRUSTED_IP_HEADER`, e.g. Vercel's `x-real-ip`). Production ignores client-supplied headers otherwise, so without that setting all callers share one rate-limit bucket.

## Threats and controls
| Threat | Control | Evidence |
|---|---|---|
| Cross-user access | RLS, no write grants, ownership checks | DB test "two users" |
| Privilege escalation | no grants on staff tables; capability checks; app role holds only its own grants | DB tests; browser: non-staff refused |
| Tampered policy text, listing copy or category rules | server-side policy gate and listing validation; client checks are not load-bearing | server unit tests |
| Unreviewed content going public | state machine; new photo/edit returns to review or draft | DB tests |
| Expired content still visible or reappearing in search | expiry-aware visibility queries; worker sweep with a lease | DB tests; browser journeys |
| Forgotten consent | notice version and consent timestamp recorded at sign-up and in settings; none is assumed | DB tests; browser journeys |
| Hidden sponsorships or misleading price cuts | sponsored labels in feed and search plus gating; price-change history with prior-price rules | DB tests; browser journey |
| Quota/photo races | advisory locks, unique position 0-4 | concurrent DB tests |
| CSRF | SameSite=Lax; Next action origin check; explicit origin check on POST handlers | browser: cross-site contact 403 |
| Open redirect | `safeReturnPath`; auth query sanitising | unit + browser tests |
| Account enumeration | neutral register/reset/resend replies | code review only |
| Abuse | database-backed rate limits (auth, saves, enquiries, reports, tickets, reveal, uploads) with expiry | mostly code review |
| Forged email events | Svix HMAC, 5-minute window, idempotent `svix-id` dedupe | dedupe tested |
| Payment forgery | no provider yet; DB function checks amount, account, order and idempotency; paid invoices link to payments | DB tests |
| Staff account theft | mandatory second factor for staff writes | DB test; browser MFA journey |
| Audit tampering | triggers reject update/delete | DB test (a database owner can still disable triggers) |

## Open items
- **Not verified against hosted Supabase** (Auth, Storage, pooler, roles, TOTP). Run the two-user and staff tests there before launch.
- `app.require_aal2` is not enabled by this repo's migrations; the app already enforces a second factor, and turning the setting on after every staff member has enrolled adds database-level enforcement.
- `public.public_profiles` is an owner-rights view by design (safe columns only); Supabase's linter will flag it.
- `style-src` allows inline styles. No penetration test. No malware scanning of uploads (images are re-encoded).
- Orphaned storage objects of deleted or archived listings are not swept. Account erasure removes only files it can reach.
