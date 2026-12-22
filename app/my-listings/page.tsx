import type { Metadata } from 'next';
import Link from 'next/link';
import { AccountShell, Empty } from '@/components/page-shell';
import { ActionForm, SubmitButton } from '@/components/action-form';
import { transitionListing } from '@/app/actions/account';
import { priceLabel } from '@/components/listing-card';
import { requireViewer } from '@/lib/server/session';
import { myListings } from '@/lib/server/listings';
import { asViewer } from '@/lib/server/db';
import { ACTIONS, label } from '@/lib/listing-actions';

export const metadata: Metadata = { title: 'My listings', robots: { index: false, follow: false } };
const TABS = ['', 'draft', 'pending_review', 'published', 'paused', 'rejected', 'sold', 'removed', 'expired'];
export default async function MyListingsPage({ searchParams }: { searchParams: Promise<{ status?: string; listingId?: string }> }) {
  const viewer = await requireViewer('/my-listings');
  const params = await searchParams;
  const status = TABS.includes(params.status ?? '') ? (params.status ?? '') : '';
  const [items, [plan]] = await Promise.all([myListings(viewer, status), asViewer(viewer, (q) => q<{ plan: string; quota: number; active_count: number }>('select * from public.my_plan()'))]);
  return <AccountShell current="/my-listings" title="My listings">
    <div className="notice"><p><strong>{plan!.active_count} of {plan!.quota}</strong> active listings used on the {plan!.plan === 'premium' ? 'Premium' : 'Free'} plan (live or waiting for review). {plan!.active_count >= plan!.quota && <Link className="text-link" href="/pricing">See plan options</Link>}</p></div>
    <p><Link className="button button-lime" href="/post-ad">Post an ad</Link></p>
    <nav className="account-nav" aria-label="Listing status">{TABS.map((t) => <Link key={t} href={t ? `/my-listings?status=${t}` : '/my-listings'} aria-current={t === status ? 'page' : undefined}>{label(t)}</Link>)}</nav>
    {!items.length ? <Empty title="No listings here yet" /> : <ul className="row-list">{items.map((l) => <li key={l.id} className="content-panel row-item">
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
