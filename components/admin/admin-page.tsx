import Link from 'next/link';
import type { AdminPageKey } from '@/lib/admin-contracts';
import { adminPages } from '@/lib/admin-pages';

const routes: Array<{ key: AdminPageKey; href: string }> = [
  { key: 'listings', href: '/admin/listings' }, { key: 'pending-moderation', href: '/admin/listings/pending' }, { key: 'reported-listings', href: '/admin/listings/reported' }, { key: 'removed-listings', href: '/admin/listings/removed' }, { key: 'users', href: '/admin/users' }, { key: 'categories', href: '/admin/categories' }, { key: 'subscriptions', href: '/admin/subscriptions' }, { key: 'payments', href: '/admin/payments' }, { key: 'featured-listings', href: '/admin/featured' }, { key: 'reports', href: '/admin/reports' }, { key: 'support', href: '/admin/support' }, { key: 'contact-messages', href: '/admin/contact-messages' }, { key: 'content', href: '/admin/content' }, { key: 'seo-pages', href: '/admin/seo-pages' }, { key: 'settings', href: '/admin/settings' }, { key: 'audit-logs', href: '/admin/audit-logs' }, { key: 'system-health', href: '/admin/system-health' },
];
const unavailableActionLabels: Partial<Record<AdminPageKey, string[]>> = {
  'listing-detail': ['Approve listing', 'Reject listing', 'Remove listing'], 'pending-moderation': ['Approve selected', 'Reject selected'], 'removed-listings': ['Restore listing'], 'user-detail': ['Suspend account', 'Reactivate account'], categories: ['Create category', 'Save changes'], subscriptions: ['Cancel subscription'], payments: ['Issue refund'], 'featured-listings': ['Add placement'], reports: ['Resolve report'], support: ['Assign case', 'Send reply'], 'contact-messages': ['Retry email delivery'], content: ['Publish content'], 'seo-pages': ['Publish SEO page'], settings: ['Save settings'],
};

function UnavailablePanel({ title }: { title: string }) {
  return <section className="admin-state-panel" aria-labelledby="admin-unavailable-title">
    <div className="admin-state-icon" aria-hidden="true">i</div>
    <p className="admin-kicker">ADMIN DATA CONNECTION NOT CONFIGURED</p>
    <h2 id="admin-unavailable-title">{title} cannot be loaded</h2>
    <p>No staff session or authorized admin data service is connected in this frontend stage. This is <strong>not</strong> an empty result and does not confirm that no records exist.</p>
    <div className="admin-state-divider" />
    <p className="admin-boundary-copy">Prompt 6 must implement server-verified staff identity and capabilities, authorization on every read and mutation, audit logging, and real loading/error/empty states before this workspace can show operational records.</p>
  </section>;
}

function SectionDescription({ pageKey }: { pageKey: AdminPageKey }) {
  const page = adminPages[pageKey];
  if (pageKey === 'overview') return <p className="admin-section-description">Live queue summaries and service signals require an authorized staff session and verified data sources. No operational counts are available in this frontend-only preview.</p>;
  if (pageKey === 'payments' || pageKey === 'subscriptions') return <p className="admin-section-description">Financial records must come from the verified billing ledger. ORINDLE has no sale commission; Free is ₹0 and Premium is ₹499/month, activated only after verified payment. No billing provider integration is connected here.</p>;
  if (pageKey === 'system-health') return <p className="admin-section-description">No health probes have run from this application. Service state is unknown; no green/healthy status is implied.</p>;
  if (pageKey === 'audit-logs') return <p className="admin-section-description">No audit events can be queried until a server-side, append-only audit service and staff authorization are implemented.</p>;
  if (pageKey === 'seo-pages') return <p className="admin-section-description">Indexable curated pages require live inventory, useful unique content, canonical rules and a freshness policy. No city/category inventory is connected.</p>;
  if (pageKey === 'contact-messages') return <p className="admin-section-description">Message persistence and email-delivery outcomes must be reported separately. No contact-message or delivery integration is available in this preview.</p>;
  if (pageKey === 'reported-listings' || pageKey === 'reports') return <p className="admin-section-description">Reports are allegations, not findings. Review rules, evidence, notice, appeal and resolution history before any authorized action.</p>;
  if (pageKey === 'removed-listings') return <p className="admin-section-description">Removal, rejection and restoration decisions require a recorded policy reason, appropriate notice and an appeal/review path.</p>;
  if (pageKey === 'featured-listings') return <p className="admin-section-description">Premium placement is supported only by verified entitlement. Any manual grant would require explicit capability, duration, customer disclosure and an audit reason.</p>;
  if (pageKey === 'settings') return <p className="admin-section-description">Secrets and credentials are never displayed here. Configuration mutations are unavailable until server validation, scoped authorization and audit history exist.</p>;
  return <p className="admin-section-description">{page.summary} Records and actions require a connected service and server-side authorization.</p>;
}

export function AdminPage({ pageKey, recordId }: { pageKey: AdminPageKey; recordId?: string }) {
  const page = adminPages[pageKey];
  const isRecordDetail = pageKey === 'listing-detail' || pageKey === 'user-detail';
  const title = recordId ? `${page.title}: ${recordId}` : page.title;
  const actions = unavailableActionLabels[pageKey] ?? [];
  return <>
    <section className="admin-page-heading">
      <div><p className="admin-kicker">{pageKey === 'overview' ? 'INTERNAL OPERATIONS' : `OPERATIONS / ${page.title.toUpperCase()}`}</p><h1>{title}</h1><p>{page.summary}</p></div>
      <span className="admin-unavailable-chip"><span aria-hidden="true">●</span> Access unavailable</span>
    </section>
    {pageKey === 'overview' && <section className="admin-overview-links" aria-labelledby="admin-shortcuts-title"><div className="admin-section-head"><div><p className="admin-kicker">WORKSPACE</p><h2 id="admin-shortcuts-title">Operations areas</h2><p>Open a workspace; each currently requires its own authorized data service.</p></div></div><div className="admin-shortcut-grid">{routes.map(({ key, href }) => <Link className="admin-shortcut-card" key={key} href={href}><span>{adminPages[key].title}</span><span aria-hidden="true">↗</span><small>{adminPages[key].summary}</small></Link>)}</div></section>}
    {!isRecordDetail && <section className="admin-focus-card" aria-labelledby="admin-focus-title"><div className="admin-focus-heading"><div><p className="admin-kicker">{pageKey === 'system-health' ? 'SERVICE SIGNALS' : pageKey === 'audit-logs' ? 'PRIVILEGED ACTIVITY' : pageKey === 'overview' ? 'LIVE WORKLOAD' : 'RECORDS'}</p><h2 id="admin-focus-title">{pageKey === 'overview' ? 'Operational snapshot' : pageKey === 'system-health' ? 'Probe results' : pageKey === 'audit-logs' ? 'Audit events' : pageKey === 'pending-moderation' ? 'Review queue' : pageKey === 'reported-listings' || pageKey === 'reports' ? 'Report queue' : pageKey === 'removed-listings' ? 'Decision history' : pageKey === 'featured-listings' ? 'Placement eligibility' : pageKey === 'contact-messages' ? 'Submitted messages' : pageKey === 'seo-pages' ? 'Curated landing pages' : pageKey === 'settings' ? 'Configuration' : pageKey === 'categories' ? 'Category catalogue' : pageKey === 'payments' ? 'Transaction records' : pageKey === 'subscriptions' ? 'Membership records' : pageKey === 'support' ? 'Support queue' : pageKey === 'content' ? 'Published content' : pageKey === 'users' ? 'Account directory' : 'Listing catalogue'}</h2></div>{pageKey !== 'overview' && <div className="admin-filter-preview"><label htmlFor="admin-search-preview">Search {pageKey === 'users' ? 'accounts' : pageKey === 'listings' ? 'listings' : pageKey === 'categories' ? 'categories' : 'records'}</label><input id="admin-search-preview" type="search" disabled placeholder="Unavailable until data access is connected" /></div>}</div><SectionDescription pageKey={pageKey} /><UnavailablePanel title={pageKey === 'overview' ? 'Operational overview' : pageKey === 'system-health' ? 'System probes' : pageKey === 'audit-logs' ? 'Audit log' : page.title} />
      {!!actions.length && <div className="admin-action-row" aria-label="Unavailable actions">{actions.map(action => <button key={action} type="button" disabled title="Unavailable: server-side staff authorization and a verified admin API are not connected">{action}</button>)}<p>Unavailable until the relevant server capability, confirmation flow and audit logging are implemented.</p></div>}
    </section>}
    {isRecordDetail && <section className="admin-record-unavailable"><div className="admin-focus-heading"><div><p className="admin-kicker">RECORD DETAIL</p><h2>{pageKey === 'listing-detail' ? 'Listing information and review history' : 'Account context and activity'}</h2></div></div><SectionDescription pageKey={pageKey} /><UnavailablePanel title={pageKey === 'listing-detail' ? 'Listing record' : 'Account record'} />{!!actions.length && <div className="admin-action-row">{actions.map(action => <button key={action} type="button" disabled title="Unavailable until authorized server API is connected">{action}</button>)}<p>No action will be submitted or simulated.</p></div>}</section>}
    <aside className="admin-implementation-note"><strong>Private route notice</strong><span>Search-engine exclusion does not protect this page. The current preview has no authorization boundary; Prompt 6 must enforce access on the server before data or actions are connected.</span>{isRecordDetail && recordId && <Link href={pageKey === 'listing-detail' ? '/admin/listings' : '/admin/users'}>Return to {pageKey === 'listing-detail' ? 'listings' : 'users'}</Link>}</aside>
  </>;
}
