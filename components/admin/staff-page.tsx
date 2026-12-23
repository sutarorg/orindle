import 'server-only';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { ActionForm, SubmitButton } from '@/components/action-form';
import { adminAction } from '@/app/actions/admin';
import { adminPages } from '@/lib/admin-pages';
import type { AdminPageKey } from '@/lib/admin-contracts';
import { policyDocuments } from '@/lib/policies';
import { asService, asViewer, type Query } from '@/lib/server/db';
import { readiness } from '@/lib/server/env';
import { policyHash } from '@/lib/server/policy';
import { requireCapability, type Viewer } from '@/lib/server/session';
import { supabaseAdmin } from '@/lib/supabase/server';
import { uuid } from '@/lib/validation';
import { AdminShell } from './admin-shell';

type Params = Record<string, string | undefined>;
type Row = Record<string, unknown>;
type Ctx = { read: (sql: string, params?: unknown[]) => Promise<Row[]>; can: (capability: string) => boolean; query: Params; recordId?: string; viewer: Viewer };

const PAGE = 25;
const offset = (q: Params) => (Math.min(Math.max(Number.parseInt(q.page ?? '1', 10) || 1, 1), 1000) - 1) * PAGE;
const show = (value: unknown) => value === null || value === undefined || value === '' ? '—'
  : value instanceof Date ? value.toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })
  : typeof value === 'string' && /^\d{4}-\d\d-\d\dT\d\d:\d\d/.test(value) ? new Date(value).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })
  : typeof value === 'boolean' ? (value ? 'Yes' : 'No')
  : typeof value === 'object' ? JSON.stringify(value) : String(value);
const rupees = (paise: unknown) => paise === null || paise === undefined ? '—' : `₹${(Number(paise) / 100).toLocaleString('en-IN')}`;

function Table({ rows, columns, empty = 'No records.' }: { rows: Row[]; columns: Array<[string, string, ((row: Row) => ReactNode)?]>; empty?: string }) {
  if (!rows.length) return <p className="muted">{empty}</p>;
  return <div className="table-scroll" role="region" aria-label="Records" tabIndex={0}><table>
    <thead><tr>{columns.map(([key, label]) => <th key={key} scope="col">{label}</th>)}</tr></thead>
    <tbody>{rows.map((row, i) => <tr key={String(row.id ?? row.slug ?? i)}>{columns.map(([key, , render]) => <td key={key}>{render ? render(row) : show(row[key])}</td>)}</tr>)}</tbody>
  </table></div>;
}

function Pager({ route, query, count }: { route: string; query: Params; count: number }) {
  const page = offset(query) / PAGE + 1;
  const href = (n: number) => `${route}?${new URLSearchParams({ ...(query.q ? { q: query.q } : {}), ...(query.status ? { status: query.status } : {}), page: String(n) })}`;
  return <nav className="pager" aria-label="Pages">{page > 1 && <Link href={href(page - 1)}>Previous</Link>}<span>Page {page}</span>{count === PAGE && <Link href={href(page + 1)}>Next</Link>}</nav>;
}

function Search({ route, query, statuses }: { route: string; query: Params; statuses?: string[] }) {
  return <form action={route} className="field-row" role="search">
    <div className="field"><label htmlFor="admin-q">Search</label><input id="admin-q" name="q" type="search" defaultValue={query.q} maxLength={80} /></div>
    {statuses && <div className="field"><label htmlFor="admin-status">Status</label><select id="admin-status" name="status" defaultValue={query.status ?? ''}><option value="">Any</option>{statuses.map((s) => <option key={s} value={s}>{s.replaceAll('_', ' ')}</option>)}</select></div>}
    <button className="button button-outline button-small">Apply</button>
  </form>;
}

function Reason({ id, label = 'Reason (recorded)', required = true }: { id: string; label?: string; required?: boolean }) {
  return <div className="field"><label htmlFor={`reason-${id}`}>{label}</label><textarea id={`reason-${id}`} name="reason" maxLength={500} minLength={required ? 5 : undefined} required={required} /></div>;
}

const LISTING_STATUSES = ['draft', 'pending_review', 'published', 'rejected', 'paused', 'sold', 'removed', 'expired', 'archived'];

async function listingTable(ctx: Ctx, route: string, fixed?: string) {
  const status = fixed ?? (LISTING_STATUSES.includes(ctx.query.status ?? '') ? ctx.query.status : null);
  const rows = await ctx.read(`select id, title, category_slug, city, state, price_paise, status, created_at from public.listings
    where ($1::text is null or status::text = $1) and ($2::text is null or title ilike '%' || $2 || '%')
    order by created_at ${fixed === 'pending_review' ? 'asc' : 'desc'} limit ${PAGE} offset $3`, [status ?? null, ctx.query.q || null, offset(ctx.query)]);
  return <>
    <Search route={route} query={ctx.query} statuses={fixed ? undefined : LISTING_STATUSES} />
    <Table rows={rows} empty={fixed === 'pending_review' ? 'Nothing is waiting for review.' : 'No listings match.'} columns={[
      ['title', 'Listing', (r) => <Link href={`/admin/listings/${r.id}`}>{show(r.title) === '—' ? '(untitled)' : show(r.title)}</Link>],
      ['category_slug', 'Category'], ['city', 'City'], ['price_paise', 'Price', (r) => rupees(r.price_paise)], ['status', 'Status'], ['created_at', 'Created'],
    ]} />
    <Pager route={route} query={ctx.query} count={rows.length} />
  </>;
}

async function listingDetail(ctx: Ctx) {
  const id = uuid.safeParse(ctx.recordId);
  const [l] = id.success ? await ctx.read('select * from public.listings where id = $1', [id.data]) : [];
  if (!l) return <p>No listing with this id is visible to you.</p>;
  const images = await ctx.read('select id from public.listing_images where listing_id = $1 order by position', [l.id]);
  const events = await ctx.read('select id, from_status, to_status, reason, created_at from public.listing_events where listing_id = $1 order by created_at desc limit 50', [l.id]);
  const reports = ctx.can('admin.reports.read') ? await ctx.read('select id, reason, details, status, created_at from public.listing_reports where listing_id = $1 order by created_at desc', [l.id]) : [];
  const status = String(l.status);
  const decisions = [
    ...(status === 'pending_review' && ctx.can('admin.listings.review') ? [['approve', 'Approve'], ['reject', 'Reject']] : []),
    ...(['published', 'paused', 'pending_review'].includes(status) && ctx.can('admin.listings.remove') ? [['remove', 'Remove']] : []),
    ...(status === 'removed' && ctx.can('admin.listings.restore') ? [['reinstate', 'Reinstate as draft']] : []),
  ] as Array<[string, string]>;
  return <>
    <h2>{show(l.title)}</h2>
    <dl className="admin-facts">{([['Status', l.status], ['Status reason', l.status_reason], ['Category', l.category_slug], ['Price', rupees(l.price_paise)], ['Price type', l.price_type], ['Condition', l.condition], ['Location', [l.locality, l.city, l.state, l.pin_code].filter(Boolean).join(', ')], ['Seller', l.owner_id], ['Version', l.version]] as const).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{k === 'Seller' && ctx.can('admin.users.read') ? <Link href={`/admin/users/${v}`}>{show(v)}</Link> : show(v)}</dd></div>)}</dl>
    <p className="preserve-lines">{show(l.description)}</p>
    <div className="photo-grid">{images.map((image, i) => (
      // eslint-disable-next-line @next/next/no-img-element
      <img key={String(image.id)} src={`/media/${image.id}?thumb=1`} alt={`Listing photo ${i + 1}`} width={160} height={160} />))}</div>
    {decisions.length > 0 && l.owner_id !== ctx.viewer.id && <ActionForm action={adminAction} hidden={{ op: 'moderate', id: String(l.id), version: String(l.version) }}>
      <Reason id="moderate" label="Reason (required except for approval; shown to the seller)" required={false} />
      <div className="inline-actions">{decisions.map(([value, label]) => <SubmitButton key={value} name="decision" value={value} className="button button-outline">{label}</SubmitButton>)}</div>
    </ActionForm>}
    {ctx.can('admin.featured.manage') && status === 'published' && <ActionForm action={adminAction} hidden={{ op: 'featured', id: String(l.id) }}>
      <h3>Featured placement</h3><p className="muted">Shown in the block labelled Sponsored. It does not change organic order. Use 0 days to remove.</p>
      <div className="field"><label htmlFor="featured-days">Days (0–90)</label><input id="featured-days" name="days" type="number" min={0} max={90} required /></div>
      <Reason id="featured" /><SubmitButton className="button button-outline">Save placement</SubmitButton>
    </ActionForm>}
    <h3>History</h3><Table rows={events} columns={[['created_at', 'When'], ['from_status', 'From'], ['to_status', 'To'], ['reason', 'Reason']]} />
    {ctx.can('admin.reports.read') && <><h3>Reports</h3><Table rows={reports} columns={[['created_at', 'When'], ['reason', 'Reason'], ['details', 'Details'], ['status', 'Status']]} /></>}
  </>;
}

async function userDetail(ctx: Ctx) {
  const id = uuid.safeParse(ctx.recordId);
  const [p] = id.success ? await ctx.read('select id, username, display_name, city, state, status, suspended_until, created_at from public.profiles where id = $1', [id.data]) : [];
  if (!p) return <p>No account with this id is visible to you.</p>;
  // Reading contact details is itself written to the audit log.
  const [contact] = await ctx.read('select email, phone from public.admin_log_user_view($1)', [p.id]);
  const listings = ctx.can('admin.listings.read') ? await ctx.read('select id, title, status, created_at from public.listings where owner_id = $1 order by created_at desc limit 50', [p.id]) : [];
  const status = String(p.status);
  const [hold] = ctx.can('admin.users.hold') ? await ctx.read('select reason, created_at from public.legal_holds where user_id = $1', [p.id]) : [];
  return <>
    <h2>{show(p.display_name)} <span className="status-chip">{status}</span></h2>
    <dl className="admin-facts">{([['Username', p.username], ['Email', contact?.email], ['Phone', contact?.phone], ['City', p.city], ['State', p.state], ['Joined', p.created_at], ['Suspended until', p.suspended_until]] as const).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{show(v)}</dd></div>)}</dl>
    {p.id !== ctx.viewer.id && ((status === 'active' && ctx.can('admin.users.suspend')) || (status === 'suspended' && ctx.can('admin.users.reactivate'))) &&
      <ActionForm action={adminAction} hidden={{ op: 'user', id: String(p.id), decision: status === 'active' ? 'suspended' : 'active' }}>
        {status === 'active' && <div className="field"><label htmlFor="until">Suspend until (optional)</label><input id="until" name="until" type="date" /></div>}
        <Reason id="user" /><SubmitButton className="button button-outline">{status === 'active' ? 'Suspend account' : 'Reactivate account'}</SubmitButton>
      </ActionForm>}
    {p.id !== ctx.viewer.id && ctx.can('admin.users.hold') && <ActionForm action={adminAction} hidden={{ op: 'hold', id: String(p.id), decision: hold ? 'release' : 'place' }}>
      <h3>Legal hold</h3><p className="muted">{hold ? `On hold since ${show(hold.created_at)}: ${show(hold.reason)}` : 'No hold. A hold blocks erasure.'}</p>
      <Reason id="hold" /><SubmitButton className="button button-outline">{hold ? 'Release hold' : 'Place hold'}</SubmitButton></ActionForm>}
    {p.id !== ctx.viewer.id && ctx.can('admin.users.erase') && !hold && <ActionForm action={adminAction} hidden={{ op: 'erase', id: String(p.id) }}>
      <h3>Erase personal data</h3><p className="muted">Only for a verified, open privacy request. Removes profile, contact, listing and photo data and the sign-in record. This cannot be undone.</p>
      <div className="field"><label htmlFor="erase-confirm">Type ERASE to confirm</label><input id="erase-confirm" name="confirm" autoComplete="off" required /></div>
      <Reason id="erase" /><SubmitButton className="button button-outline">Erase account data</SubmitButton></ActionForm>}
    <h3>Listings</h3><Table rows={listings} columns={[['title', 'Title', (r) => <Link href={`/admin/listings/${r.id}`}>{show(r.title)}</Link>], ['status', 'Status'], ['created_at', 'Created']]} />
  </>;
}

async function tickets(ctx: Ctx, route: string, contactOnly: boolean) {
  const rows = await ctx.read(`select id, reference, kind, name, email, subject, message, status, created_at, ack_due_at, resolve_due_at from public.support_tickets
    where ${contactOnly ? "kind = 'contact' and" : ''} ($1::text is null or status = $1) and ($2::text is null or reference ilike $2 || '%' or subject ilike '%' || $2 || '%')
    order by (status in ('resolved','closed')), created_at asc limit ${PAGE} offset $3`, [ctx.query.status || null, ctx.query.q || null, offset(ctx.query)]);
  return <>
    <Search route={route} query={ctx.query} statuses={['open', 'in_progress', 'resolved', 'closed']} />
    {!rows.length && <p className="muted">No requests match.</p>}
    {rows.map((t) => <details key={String(t.id)} className="content-panel">
      <summary><strong>{show(t.reference)}</strong> · {show(t.kind)} · {show(t.status)} · {show(t.subject)}</summary>
      <p className="muted">{show(t.name)} · {show(t.email)} · received {show(t.created_at)}{t.ack_due_at ? ` · acknowledge by ${show(t.ack_due_at)}` : ''}{t.resolve_due_at ? ` · resolve by ${show(t.resolve_due_at)}` : ''}{t.kind === 'grievance' && !t.ack_due_at ? ' · due dates not configured' : ''}</p>
      <p className="preserve-lines">{show(t.message)}</p>
      {ctx.can('admin.support.respond') && <ActionForm action={adminAction} hidden={{ op: 'ticket', id: String(t.id) }} resetOnSuccess>
        <div className="field"><label htmlFor={`status-${t.id}`}>Status</label><select id={`status-${t.id}`} name="status" defaultValue={String(t.status)}><option value="open">Open</option><option value="in_progress">In progress</option><option value="resolved">Resolved</option><option value="closed">Closed</option></select></div>
        <Reason id={String(t.id)} label="Note or reply" required={false} />
        <label className="check"><input type="checkbox" name="reply" /> <span>Email this text to the requester</span></label>
        <SubmitButton className="button button-outline">Save</SubmitButton>
      </ActionForm>}
    </details>)}
    <Pager route={route} query={ctx.query} count={rows.length} />
  </>;
}

const RENDER: Record<AdminPageKey, (ctx: Ctx) => Promise<ReactNode>> = {
  overview: async (ctx) => {
    const [row] = await ctx.read('select public.admin_overview() as c');
    const c = row!.c as Row;
    return <dl className="admin-facts">{([['Registered users', c.users], ['Published listings', c.published], ['Pending moderation', c.pending], ['Open reports', c.reports], ['Open support requests', c.tickets], ['Active Premium subscriptions', c.subscriptions], ['Failed emails', c.failed_email]] as const).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{show(v)}</dd></div>)}</dl>;
  },
  listings: (ctx) => listingTable(ctx, '/admin/listings'),
  'pending-moderation': (ctx) => listingTable(ctx, '/admin/listings/pending', 'pending_review'),
  'removed-listings': (ctx) => listingTable(ctx, '/admin/listings/removed', 'removed'),
  'reported-listings': async (ctx) => {
    const rows = await ctx.read(`select l.id, l.title, l.status, count(*) as reports, min(r.created_at) as first_report from public.listing_reports r join public.listings l on l.id = r.listing_id
      where r.status = 'open' group by l.id order by min(r.created_at) limit ${PAGE} offset $1`, [offset(ctx.query)]);
    return <><Table rows={rows} empty="No listings have open reports." columns={[['title', 'Listing', (r) => <Link href={`/admin/listings/${r.id}`}>{show(r.title)}</Link>], ['status', 'Status'], ['reports', 'Open reports'], ['first_report', 'Oldest report']]} /><Pager route="/admin/listings/reported" query={ctx.query} count={rows.length} /></>;
  },
  'listing-detail': listingDetail,
  reports: async (ctx) => {
    const rows = await ctx.read(`select id, listing_id, reason, details, status, resolution, created_at from public.listing_reports order by (status <> 'open'), created_at limit ${PAGE} offset $1`, [offset(ctx.query)]);
    return <>{!rows.length && <p className="muted">No reports have been made.</p>}{rows.map((r) => <article key={String(r.id)} className="content-panel">
      <h2>{show(r.reason)} <span className="status-chip">{show(r.status)}</span></h2>
      <p>{show(r.details)}</p><p className="muted">{show(r.created_at)} · <Link href={`/admin/listings/${r.listing_id}`}>Open the listing</Link></p>
      {r.status === 'open' && ctx.can('admin.reports.resolve') ? <ActionForm action={adminAction} hidden={{ op: 'report', id: String(r.id) }}><Reason id={String(r.id)} /><div className="inline-actions"><SubmitButton name="decision" value="actioned" className="button button-outline">Mark actioned</SubmitButton><SubmitButton name="decision" value="dismissed" className="button button-outline">Dismiss</SubmitButton></div></ActionForm> : <p>{show(r.resolution)}</p>}
    </article>)}<Pager route="/admin/reports" query={ctx.query} count={rows.length} /></>;
  },
  users: async (ctx) => {
    const rows = await ctx.read(`select id, username, display_name, city, status, created_at from public.profiles
      where ($1::text is null or username ilike '%' || $1 || '%' or display_name ilike '%' || $1 || '%') order by created_at desc limit ${PAGE} offset $2`, [ctx.query.q || null, offset(ctx.query)]);
    return <><Search route="/admin/users" query={ctx.query} /><Table rows={rows} columns={[['display_name', 'Name', (r) => <Link href={`/admin/users/${r.id}`}>{show(r.display_name || r.username)}</Link>], ['username', 'Username'], ['city', 'City'], ['status', 'Status'], ['created_at', 'Joined']]} /><Pager route="/admin/users" query={ctx.query} count={rows.length} /></>;
  },
  'user-detail': userDetail,
  categories: async (ctx) => {
    const rows = await ctx.read(`select c.slug, c.name, c.active, c.sort_order, (select count(*) from public.listings l where l.category_slug = c.slug and l.status in ('published','pending_review','paused')) as open_listings
      from public.categories c order by c.sort_order, c.name`);
    return <><Table rows={rows} columns={[['name', 'Name'], ['slug', 'Slug'], ['active', 'Active'], ...(ctx.can('admin.listings.read') ? [['open_listings', 'Open listings'] as [string, string]] : [])]} />
      <p className="muted">Deactivating a category stops new submissions and approvals. Existing published listings stay online until they end.</p>
      {ctx.can('admin.categories.manage') && <ActionForm action={adminAction} hidden={{ op: 'category' }}><h2>Create or update a category</h2>
        <div className="field"><label htmlFor="slug">Slug</label><input id="slug" name="slug" pattern="[a-z0-9\-]{2,40}" required /></div>
        <div className="field"><label htmlFor="name">Name</label><input id="name" name="name" minLength={2} maxLength={40} required /></div>
        <label className="check"><input type="checkbox" name="active" defaultChecked /> <span>Active</span></label>
        <Reason id="category" /><SubmitButton>Save category</SubmitButton></ActionForm>}</>;
  },
  subscriptions: async (ctx) => {
    const rows = await ctx.read(`select id, user_id, provider, provider_subscription_id, provider_plan_id, mode, status, current_period_end, cancel_at_period_end, checkout_verified_at, created_at from public.subscriptions order by created_at desc limit ${PAGE} offset $1`, [offset(ctx.query)]);
    return <><p>Rows appear once a checkout attempt exists. Status comes from verified provider events and reconciliation, never from the browser.</p><Table rows={rows} columns={[['user_id', 'User'], ['provider_subscription_id', 'Provider subscription'], ['provider_plan_id', 'Plan'], ['mode', 'Mode'], ['status', 'Status'], ['current_period_end', 'Period end'], ['cancel_at_period_end', 'Cancelling'], ['checkout_verified_at', 'Checkout verified']]} /><Pager route="/admin/subscriptions" query={ctx.query} count={rows.length} /></>;
  },
  payments: async (ctx) => {
    const rows = await ctx.read(`select id, user_id, provider, provider_event_id, provider_payment_id, invoice_id, kind, amount_paise, occurred_at from public.payment_ledger order by occurred_at desc limit ${PAGE} offset $1`, [offset(ctx.query)]);
    return <><p>Read-only, append-only ledger of provider-verified events. Refunds are issued in the provider dashboard and recorded here; they cannot be issued from this page.</p><Table rows={rows} columns={[['occurred_at', 'When'], ['user_id', 'User'], ['kind', 'Event'], ['amount_paise', 'Amount', (r) => rupees(r.amount_paise)], ['provider', 'Provider'], ['invoice_id', 'Invoice'], ['provider_payment_id', 'Payment']]} /><Pager route="/admin/payments" query={ctx.query} count={rows.length} /></>;
  },
  'featured-listings': async (ctx) => {
    const rows = await ctx.read('select g.listing_id as id, l.title, g.ends_at, g.reason from public.featured_grants g join public.listings l on l.id = g.listing_id order by g.ends_at desc limit 100');
    return <><p>Staff grants. Add or remove one from a published listing&apos;s detail page. Premium sellers are eligible automatically.</p><Table rows={rows} empty="No staff grants." columns={[['title', 'Listing', (r) => <Link href={`/admin/listings/${r.id}`}>{show(r.title)}</Link>], ['ends_at', 'Ends'], ['reason', 'Reason']]} /></>;
  },
  support: (ctx) => tickets(ctx, '/admin/support', false),
  'contact-messages': async (ctx) => {
    const email = await ctx.read('select id, template, recipient, status, attempts, last_error, created_at from public.email_outbox order by created_at desc limit 50');
    return <>{await tickets(ctx, '/admin/contact-messages', true)}<h2>Email delivery</h2><p className="muted">“Sent” means the provider accepted the message. “Delivered” needs a signed provider event.</p>
      <Table rows={email} empty="No email has been queued." columns={[['created_at', 'Queued'], ['template', 'Template'], ['recipient', 'Recipient'], ['status', 'Status'], ['attempts', 'Attempts'], ['last_error', 'Last error'], ['retry', 'Retry', (r) => r.status === 'dead' && ctx.can('admin.contact.retry-delivery') ? <ActionForm action={adminAction} hidden={{ op: 'email', id: String(r.id) }}><Reason id={String(r.id)} /><SubmitButton className="button button-outline button-small">Retry</SubmitButton></ActionForm> : '—']]} /></>;
  },
  content: async () => <><p>Policy and guide text is version-controlled in the repository and changed through code review. There is no in-app editor.</p>
    <Table rows={Object.entries(policyDocuments).map(([slug, p]) => ({ slug, title: p.title }))} columns={[['title', 'Policy', (r) => <Link href={`/${r.slug}`}>{show(r.title)}</Link>], ['approval', 'Legal approval', () => 'Not recorded']]} /></>,
  'seo-pages': async (ctx) => {
    const rows = await ctx.read("select category_slug || ' / ' || city_slug as slug, count(*) as listings from public.listings where status = 'published' and city_slug is not null group by category_slug, city_slug order by count(*) desc limit 100");
    return <><p>Category and city pages are generated from published listings. Pages without inventory are not indexed.</p><Table rows={rows} empty="No published inventory yet." columns={[['slug', 'Category / city'], ['listings', 'Published listings']]} /></>;
  },
  settings: async (ctx) => {
    const rows = await ctx.read('select key, value from public.platform_settings');
    const current = new Map(rows.map((r) => [r.key, r.value]));
    return <>{([['listing_duration_days', 'Listing duration (days)'], ['grievance_ack_hours', 'Grievance acknowledgment (hours)'], ['grievance_resolve_days', 'Grievance resolution (days)'], ['contact_response_target', 'Contact response target (hours)']] as const).map(([key, label]) =>
      <section key={key} className="content-panel"><h2>{label}</h2><p>{current.has(key) ? `Current: ${show(current.get(key))}` : 'Not set. Waiting for an owner decision.'}</p>
        {ctx.can('admin.settings.manage') && <ActionForm action={adminAction} hidden={{ op: 'setting', key }}><div className="field"><label htmlFor={key}>New value (empty clears it)</label><input id={key} name="value" type="number" min={1} max={{ listing_duration_days: 365, grievance_ack_hours: 48, grievance_resolve_days: 30, contact_response_target: 720 }[key]} /></div><Reason id={key} /><SubmitButton className="button button-outline">Save</SubmitButton></ActionForm>}</section>)}</>;
  },
  'audit-logs': async (ctx) => {
    const rows = await ctx.read(`select id, created_at, actor_id, action, entity_type, entity_id, reason, before, after, request_id from public.audit_log
      where ($1::text is null or entity_id = $1 or action ilike $1 || '%') order by id desc limit ${PAGE} offset $2`, [ctx.query.q || null, offset(ctx.query)]);
    return <><Search route="/admin/audit-logs" query={ctx.query} /><Table rows={rows} columns={[['created_at', 'When'], ['actor_id', 'Actor'], ['action', 'Action'], ['entity_type', 'Type'], ['entity_id', 'Record'], ['reason', 'Reason'], ['before', 'Before'], ['after', 'After']]} /><Pager route="/admin/audit-logs" query={ctx.query} count={rows.length} /></>;
  },
  'system-health': async (ctx) => {
    const probe = async (name: string, work: () => Promise<unknown>) => {
      const started = Date.now();
      try { await work(); return { slug: name, state: 'Responding', ms: Date.now() - started }; }
      catch { return { slug: name, state: 'Failing', ms: Date.now() - started }; }
    };
    const probes = await Promise.all([
      probe('Database (worker role)', () => asService((q: Query) => q('select 1'))),
      probe('Storage', async () => { const { error } = await supabaseAdmin().storage.from('listing-media').list('', { limit: 1 }); if (error) throw error; }),
    ]);
    const [row] = await ctx.read('select public.admin_health() as h');
    const h = row!.h as Row;
    const facts = (items: ReadonlyArray<readonly [string, unknown]>) => <dl className="admin-facts">{items.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{show(v)}</dd></div>)}</dl>;
    const unset = (v: unknown) => v ?? 'Not configured';
    const gates = readiness();
    return <><p className="muted">Checked {show(new Date())}. “Configured” means a value is present, not that the provider was verified.</p>
      <Table rows={probes} columns={[['slug', 'Probe'], ['state', 'Result'], ['ms', 'Milliseconds']]} />
      <h2>Queues and scheduler</h2>{facts([['Email queued', h.email_queued], ['Email failed permanently', h.email_dead], ['Oldest queued email', h.email_oldest_queued ?? 'None'], ['Stuck object deletions', h.deletions_stuck], ['Last successful maintenance run', h.worker_last_success ?? 'Never'], ['Payment receipts stuck over 15 min', h.payment_receipts_stuck ?? 0], ['Failed payment events', h.payment_events_failed ?? 0], ['Abandoned checkout attempts (24 h)', h.payment_attempts_abandoned ?? 0], ['Last successful payment reconciliation', h.razorpay_recon_last_success ?? 'Never']])}
      <h2>Configuration</h2>{facts(([['Core services', gates.core], ['Email sending', gates.emailSending], ['Email webhook secret', gates.emailWebhook], ['Scheduler secret', gates.scheduler], ['Operator and grievance details', gates.operatorDetails], ['Trusted client-address header', gates.trustedProxy], ['Payment adapter code', gates.payments.code], ['Payment credentials', gates.payments.credentials], ['Payment mode consistent', gates.payments.modeConsistent], ['Razorpay approval recorded', gates.payments.approvalRecorded], ['Payment webhook secret', gates.payments.webhookConfigured], ['Live payments enabled', gates.payments.liveEnabled]] as const).map(([k, v]) => [k, v ? 'Configured' : 'Not configured'] as const))}
      <h2>Launch settings</h2>{facts([['Listing duration (days)', unset(h.listing_duration_days)], ['Grievance acknowledgment (hours)', unset(h.grievance_ack_hours)], ['Grievance resolution (days)', unset(h.grievance_resolve_days)], ['Approved policy version', h.approved_policy ?? 'None approved'], ['Policy text hash', policyHash()], ['Database login bypasses row security', h.login_bypasses_rls ? 'Yes: use the orindle_app login' : 'No']])}</>;
  },
};

/** Every staff page is authorized here; row level security and SQL functions enforce it again. */
export async function StaffPage({ pageKey, recordId, query }: { pageKey: AdminPageKey; recordId?: string; query: Params }) {
  const page = adminPages[pageKey];
  const { viewer, capabilities } = await requireCapability(page.capability, page.route.replace('[id]', uuid.safeParse(recordId).success ? recordId! : ''));
  const ctx: Ctx = { viewer, query, recordId, can: (c) => capabilities.has(c), read: (sql, params) => asViewer(viewer, (q) => q<Row>(sql, params)) };
  return <AdminShell pageKey={pageKey} recordId={recordId} capabilities={[...capabilities]} email={viewer.email}>
    <section className="admin-page-heading"><div><p className="admin-kicker">OPERATIONS</p><h1>{page.title}</h1><p>{page.summary}</p></div></section>
    <section className="admin-focus-card">{await RENDER[pageKey](ctx)}</section>
  </AdminShell>;
}
