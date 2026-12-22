#!/usr/bin/env python3
"""Regenerates docs/repair/FINAL_ROUTE_AND_INTERACTION_MATRIX.md from the source tree.
Columns that code cannot tell (states, tests, owner dependency) are declared here; a route
without a declaration makes the script fail, so a new route cannot go unreviewed."""
import os, re, sys

E = 'e2e: sweep (6 widths, axe 1440+360)'
def walk(name):
    for d, _, files in os.walk('app'):
        if name in files:
            yield os.path.join(d, name)
def url(path):
    u = '/' + os.path.relpath(os.path.dirname(path), 'app')
    return '/' if u == '/.' else u
def read(p):
    return open(p, encoding='utf-8').read()
def imports(src):
    out = []
    for m in re.finditer(r"from '@/((?:components|app/actions|lib)[^']*)'", src):
        out.append(m.group(1))
    return out
def resolve(mod):
    for ext in ('.tsx', '.ts', '/index.ts'):
        if os.path.exists(mod + ext):
            return mod + ext
def closure(path, seen=None):
    seen = set() if seen is None else seen
    if path in seen:
        return seen
    seen.add(path)
    for mod in imports(read(path)):
        f = resolve(mod)
        if f:
            closure(f, seen)
    return seen

# (test ids, states handled, owner dependency)
PUBLIC_STATIC = ('', 'static content', 'counsel approval of text')
META = {
 '/': ('J1', 'listings; empty; database down falls back', ''),
 '/search': ('J3,J5,J6', 'results; empty; sponsored; bad params normalised', ''),
 '/categories': ('', 'database list; repository fallback', ''),
 '/categories/[slug]': ('DB-category', 'open; closed; unknown 404; noindex under 3 listings', ''),
 '/locations/[city]': ('', 'known city; unknown 404', ''),
 '/locations/[city]/[category]': ('DB-category', 'known; unknown 404; noindex', ''),
 '/listing/[slug]': ('J5', 'published; owner/staff preview; unavailable; expired hidden', ''),
 '/seller/[username]': ('', 'active seller; 404', 'counsel: seller disclosures (2026 rules r.5(3)(a))'),
 '/contact': ('J7', 'form; validation; rate limit; unavailable; target configured or not', 'operator, grievance details; response target'),
 '/grievance': ('J7', 'static + operator details', 'grievance officer; 48h/1 month settings'),
 '/register': ('J2', 'validation; closed until policy approved (strict env)', 'approved policy version; Supabase Auth'),
 '/login': ('J1,J2,J11', 'wrong password; unverified', 'Supabase Auth'),
 '/forgot-password': ('J8', 'neutral response', 'Auth email templates'),
 '/reset-password': ('J8', 'expired link; success', 'Auth email templates'),
 '/verify-email': ('', 'resend; neutral response', 'Auth email'),
 '/mfa': ('J4,DB-mfa', 'enrol; verify; wrong code; unreadable', 'Supabase TOTP enabled; recovery runbook'),
 '/post-ad': ('J3,DB-consent', 'draft; validation; consent required', 'listing duration'),
 '/my-listings': ('J3', 'all listing states; empty', ''),
 '/my-listings/[id]/edit': ('J3,J9,DB-rereview', 'edit; photos; conflict; not editable', 'Storage bucket'),
 '/enquiries': ('J5', 'sent/received; empty', ''),
 '/favourites': ('J5', 'available/unavailable; empty', ''),
 '/saved': ('', 'redirect to /favourites', ''),
 '/profile': ('DB-phone', 'validation; username taken', ''),
 '/settings': ('J2,J11', 'email, password, export, privacy request, re-consent, deactivate', 'Auth email change settings'),
 '/subscription': ('', 'checkout closed', 'payment provider approval'),
 '/billing': ('', 'ledger; empty', 'payment provider approval'),
 '/analytics': ('', 'Premium only; empty', 'payment provider approval'),
 '/pricing': ('', 'plans; checkout closed', 'payment approval; GST'),
 '/how-it-works': ('', 'includes ranking explanation', 'counsel: ranking wording'),
}
STATIC = ['/about','/community-guidelines','/cookies','/privacy','/terms','/refund-policy','/prohibited-items','/safety-tips','/help','/guides','/guides/[slug]']
SYSTEM = ['/auth/error','/email/expired','/email/failed','/email/verification-sent','/email/verified','/checkout/failed','/checkout/pending','/checkout/success','/listing-unavailable','/maintenance','/rate-limited','/session-expired','/unauthorized']
for r in STATIC: META[r] = PUBLIC_STATIC
for r in SYSTEM: META[r] = ('', 'status page; grants nothing', 'payment provider' if 'checkout' in r else '')

def auth_of(u, src):
    if u.startswith('/admin'): return 'staff capability + AAL2'
    if 'requireViewer' in src or 'AccountShell' in src and u != '/mfa': return 'verified account'
    return 'public'

rows, missing = [], []
for page in sorted(walk('page.tsx'), key=url):
    u = url(page); files = closure(page); src = read(page)
    comps = sorted({os.path.splitext(os.path.basename(f))[0] for f in files if f.startswith('components/')})
    actions = sorted({n for f in files if "'use client'" in read(f) or f.startswith('components/') or f == page
                      for m in re.finditer(r"import \{([^}]*)\} from '@/app/actions/\w+'", read(f))
                      for n in (x.strip() for x in m.group(1).split(',')) if n and not n.startswith('type ')})
    tables = sorted(set(re.findall(r'(?:from|join) public\.(\w+)', ' '.join(read(f) for f in files if f == page or f.startswith(('lib/server/listings','lib/server/categories','components/admin/staff'))))))
    if u.startswith('/admin'):
        meta = ('J4' + (',DB-erasure' if u == '/admin/users/[id]' else ''), 'allowed; unauthorized; MFA redirect; empty', 'staff provisioning')
        comps, actions, tables = ['staff-page', 'admin-shell'], ['adminAction'], ['see components/admin/staff-page.tsx']
    elif u in META: meta = META[u]
    else: missing.append(u); continue
    ev = E + ('; ' + meta[0] if meta[0] else '')
    rows.append(f"| `{u}` | {', '.join(comps) or '—'} | {', '.join(actions) or '—'} | {', '.join(tables) or '—'} | {auth_of(u, src)} | {meta[1]} | {ev} | {meta[2] or '—'} |")
if missing: sys.exit('Routes without a declaration: ' + ', '.join(missing))

API = [
 ('GET /api/account/export', 'session', '5/h', 'own rows via RLS', 'J6', '—'),
 ('POST /api/contact', 'same origin', '10/h per address, 5/h per email', '20 kB bounded body; honeypot', 'J7', 'Resend'),
 ('GET /api/cron/outbox', 'Bearer CRON_SECRET', 'lease', 'expiry, deletions, email', 'J10, DB-lease', 'scheduler'),
 ('GET /api/health', 'public', '—', 'status only', 'J10', '—'),
 ('POST /api/listings/[id]/images', 'same origin + owner', '60/h', 'streamed byte cap; re-encode', 'J3, J9', 'Storage'),
 ('POST /api/listings/view', 'same origin', 'daily dedupe', '1 kB cap; bots ignored', 'DB via record_view', '—'),
 ('POST /api/webhooks/resend', 'Svix signature', '—', '100 kB cap; order independent', 'unit signature, DB-delivery', 'Resend webhook secret'),
 ('GET /auth/callback', 'PKCE code', 'provider', 'safe return path', 'J2, J8', 'Auth redirect allow-list'),
 ('GET /auth/confirm', 'token hash', 'provider', 'safe return path', 'not exercised by a test', 'Auth email templates'),
 ('GET/HEAD /media/[id]', 'RLS on listing', '—', 'HEAD answers 405', 'J3, J9', 'Storage'),
]
found = {url(p) for p in walk('route.ts')}
declared = {a[0].split(' ', 1)[1] for a in API}
if found != declared: sys.exit(f'API route mismatch: {found ^ declared}')

actions = []
for f in sorted(os.listdir('app/actions')):
    for n in re.findall(r'export async function (\w+)', read('app/actions/' + f)):
        if f != 'shared.ts': actions.append(f'`{n}` ({f})')

doc = f"""# Route and interaction matrix

Generated by `python3 scripts/route-matrix.py`. {len(rows)} pages, {len(API)} route handlers.

Test IDs: J1–J11 are the browser journeys in `tests/e2e/journeys.test.ts` in file order (J6 sponsored and export, J7 contact, J8 password reset, J9 oversized upload, J10 worker and SEO, J11 email change);
`DB-*` are cases in `tests/db/`. "Sweep" means the page rendered without an HTTP error, page script error or horizontal overflow at six widths and passed axe;
it does **not** mean every control or state on it was exercised. Evidence is local, against embedded PostgreSQL and fake providers.

## Pages

| Route | Components | Actions | Tables | Auth | States | Evidence | Owner dependency |
|---|---|---|---|---|---|---|---|
""" + '\n'.join(rows) + """

## Route handlers

| Route | Auth | Limit | Notes | Test | Owner dependency |
|---|---|---|---|---|---|
""" + '\n'.join('| ' + ' | '.join(f'`{a[0]}`' if i == 0 else a[i] for i in range(6)) + ' |' for a in API) + """

## Server actions

""" + ', '.join(actions) + """.

Every action re-reads the session with the auth server; authorization is enforced again in SQL.

## Redirects

`/saved` → `/favourites`; legacy `/dashboard/**` → public seller routes (`lib/route-migrations.ts`, unit tested);
signed-out → `/login?next=`; unverified → `/verify-email`; non-staff → `/unauthorized`; staff without AAL2 → `/mfa`; unconfigured → `/maintenance`.

## Journeys

| Journey | Covered | Not covered |
|---|---|---|
| Visitor | search, listing, contact form | contact reveal in a browser (DB only) |
| Account | register, verify, sign in/out, reset, email change request | email change confirmation, hosted email |
| Seller | draft, photos, submit, approval | pause/sold/renew in a browser (DB only) |
| Buyer | find, save, enquire | report in a browser |
| Trust and safety | approve; re-review and conflicts (DB) | reject, remove, suspend in a browser |
| Support | grievance intake; sponsored grant | staff reply in a browser |
| Staff | MFA enrolment, setting, approval | factor recovery |
| Privacy | export; erasure and legal hold (DB) | erasure through the console |
| Premium | ledger and entitlement (DB) | checkout does not exist |
"""
open('docs/repair/FINAL_ROUTE_AND_INTERACTION_MATRIX.md', 'w').write(doc)
print(len(rows), 'pages')
