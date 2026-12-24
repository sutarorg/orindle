import type { Metadata } from 'next';
import Link from 'next/link';
import { AccountShell, Empty } from '@/components/page-shell';
import { ActionForm, SubmitButton } from '@/components/action-form';
import { transitionListing } from '@/app/actions/account';
import { priceLabel } from '@/components/listing-card';
import { requireViewer } from '@/lib/server/session';
import { myListings, myListingStatusCounts } from '@/lib/server/listings';
import { asViewer } from '@/lib/server/db';
import { ACTIONS, label } from '@/lib/listing-actions';
import { GROUPS, isGroup, type GroupKey } from '@/lib/listing-groups';

export const metadata: Metadata = { title: 'My listings', robots: { index: false, follow: false } };

export default async function MyListingsPage({ searchParams }: { searchParams: Promise<{ group?: string }> }) {
  const viewer = await requireViewer('/my-listings');
  const params = await searchParams;
  const group: GroupKey = isGroup(params.group) ? params.group : 'all';
  const [items, counts, [plan]] = await Promise.all([
    myListings(viewer, GROUPS[group].statuses),
    myListingStatusCounts(viewer),
    asViewer(viewer, (q) => q<{ plan: string; quota: number; active_count: number }>('select * from public.my_plan()')),
  ]);
  const countFor = (key: GroupKey) => {
    const statuses = GROUPS[key].statuses;
    if (statuses === null) return counts.reduce((sum, row) => sum + row.n, 0);
    return counts.filter((row) => (statuses as readonly string[]).includes(row.status)).reduce((sum, row) => sum + row.n, 0);
  };
  const atLimit = plan!.active_count >= plan!.quota;
  const planName = plan!.plan === 'premium' ? 'Premium' : 'Free';

  return <AccountShell title="My listings" description="Live, waiting for review, and saved drafts in one place.">
    <section className="listings-summary" aria-label="Listing allowance">
      <div>
        <p className="listings-quota"><strong>{plan!.active_count} of {plan!.quota}</strong> active listing allowance used on {planName}</p>
        <p className="muted small">Live and under-review listings count toward your allowance. Drafts, paused, rejected, sold, expired and removed listings do not.</p>
        {atLimit && <Link className="text-link" href="/subscription">Review plan options</Link>}
      </div>
      <Link className="button button-lime" href="/post-ad">Post an ad</Link>
    </section>

    <nav className="tab-nav" aria-label="Listing groups">
      {(Object.keys(GROUPS) as GroupKey[]).map((key) => (
        <Link key={key} href={key === 'all' ? '/my-listings' : `/my-listings?group=${key}`} aria-current={key === group ? 'page' : undefined}>
          {GROUPS[key].label} <span className="tab-count">{countFor(key)}</span>
        </Link>
      ))}
    </nav>

    {!items.length ? <Empty title="No listings here yet">
      <p>{group === 'all' ? 'When you post an ad it appears here with its review status.' : 'Nothing is in this group right now.'}</p>
      <Link className="button button-lime button-small" href="/post-ad">Post an ad</Link>
    </Empty> : <ul className="row-list">{items.map((l) => <li key={l.id} className="content-panel row-item">
      <div>{l.image_id && <img src={`/media/${l.image_id}?thumb=1`} alt="" width={96} height={72} />}</div>
      <div className="row-main">
        <h2>{l.title || 'Untitled draft'}</h2>
        <p><span className="status-chip">{label(l.status)}</span> {priceLabel(l)} · {l.enquiries} enquiries</p>
        {l.status_reason && <p className="muted">Reviewer note: {l.status_reason}</p>}
        <div className="inline-actions">
          {!['removed', 'sold', 'archived'].includes(l.status) && <Link className="button button-outline button-small" href={`/my-listings/${l.id}/edit`}>Edit</Link>}
          {l.status === 'published' && <Link className="button button-outline button-small" href={`/listing/${l.slug}`}>View</Link>}
          {l.status === 'removed' && <Link className="button button-outline button-small" href="/contact?kind=appeal">Appeal</Link>}
          <ActionForm action={transitionListing} hidden={{ id: l.id }} className="inline-actions">{(ACTIONS[l.status] ?? []).map(([action, text]) => <SubmitButton key={action} name="action" value={action} className="button button-outline button-small">{text}</SubmitButton>)}</ActionForm>
        </div>
      </div>
    </li>)}</ul>}
  </AccountShell>;
}
