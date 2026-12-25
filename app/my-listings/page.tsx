import type { Metadata } from 'next';
import Link from 'next/link';
import { PlusCircle } from 'lucide-react';
import { AccountShell } from '@/components/page-shell';
import { MyListingsClient, type SerializedMyListing } from '@/components/account/my-listings-client';
import { requireViewer } from '@/lib/server/session';
import { asViewer } from '@/lib/server/db';
import { myListingStatusCounts, myListings } from '@/lib/server/listings';
import { GROUPS, buildListingStatusCounts, listingGroupHref, resolveListingGroup } from '@/lib/listing-groups';

export const metadata: Metadata = { title: 'My listings', robots: { index: false, follow: false } };

type PlanRow = { plan: 'free' | 'premium'; quota: number; active_count: number };

export default async function MyListingsPage({ searchParams }: { searchParams: Promise<{ group?: string | string[] }> }) {
  const viewer = await requireViewer('/my-listings');
  const group = resolveListingGroup((await searchParams).group);
  const activeGroup = GROUPS.find((g) => g.key === group)!;

  const [listings, statusRows, planRows] = await asViewer(viewer, async (q) => {
    const items = await myListings(viewer, activeGroup.statuses);
    const counts = await myListingStatusCounts(viewer);
    const plan = await q<PlanRow>('select plan, quota, active_count from public.my_plan()');
    return [items, counts, plan] as const;
  });

  const counts = buildListingStatusCounts(statusRows);
  const plan = planRows[0] ?? { plan: 'free', quota: 10, active_count: 0 };
  const activeCount = plan.active_count;
  const quota = plan.quota;
  const atLimit = activeCount >= quota;
  const pct = Math.min(100, Math.round((activeCount / Math.max(quota, 1)) * 100));
  const planName = plan.plan === 'premium' ? 'Premium' : 'Free';

  const serialized: SerializedMyListing[] = listings.map((l) => ({
    ...l,
    published_at: l.published_at ? l.published_at.toISOString() : null,
    updated_at: l.updated_at.toISOString(),
    expires_at: l.expires_at ? l.expires_at.toISOString() : null,
  }));

  return (
    <AccountShell
      current="/my-listings"
      title="My listings"
      description="Manage your ads, check real status updates, and submit new items for review."
      meta={
        <>
          <span className="acct-badge acct-badge-neutral">
            {counts.all} {counts.all === 1 ? 'listing' : 'listings'}
          </span>
          <span className="acct-badge acct-badge-forest">{planName} plan</span>
        </>
      }
      action={
        <Link className="acct-btn acct-btn-primary" href="/post-ad">
          <PlusCircle size={17} aria-hidden="true" /> Post an Ad
        </Link>
      }
    >
      {/* Real listing allowance & quota progress */}
      <section className="acct-card acct-card-accent listings-quota-card" aria-label="Listing allowance">
        <div className="listings-quota-top">
          <div className="listings-quota-stat">
            <span className="acct-card-title">Listing allowance</span>
            <span className="listings-quota-number">
              {activeCount} of {quota} active listing allowance used
            </span>
          </div>
          <span className={`acct-badge ${atLimit ? 'acct-badge-warn' : 'acct-badge-success'}`}>
            {atLimit ? 'Active limit reached' : `${Math.max(0, quota - activeCount)} remaining`}
          </span>
        </div>

        <div
          className="acct-progress-track"
          role="progressbar"
          aria-label="Active listing allowance used"
          aria-valuenow={Math.min(activeCount, quota)}
          aria-valuemin={0}
          aria-valuemax={quota}
        >
          <div
            className={`acct-progress-fill${atLimit ? ' at-limit' : ''}`}
            style={{ width: `${pct}%` }}
          />
        </div>

        <div className="listings-quota-footer">
          <span>
            On the <strong>{planName}</strong> plan, pending reviews and live ads count toward your {quota}-listing limit. Drafts, paused, sold and expired ads do not use an active slot.
          </span>
          <Link className="text-link" href="/subscription">
            {plan.plan === 'free' ? 'View Free & Premium limits' : 'Manage subscription'}
          </Link>
        </div>
      </section>

      {/* Exactly three visible filter tabs — never scrolls horizontally */}
      <nav className="acct-segmented-tabs" aria-label="Filter listings by status">
        {GROUPS.map((item) => {
          const count = item.key === 'all' ? counts.all : item.key === 'active' ? counts.active : counts.pending_review;
          return (
            <Link
              key={item.key}
              href={listingGroupHref(item.key)}
              className="acct-tab"
              aria-current={group === item.key ? 'page' : undefined}
            >
              <span>{item.label}</span>
              <span className="acct-tab-count" aria-label={`${count} listings`}>{count}</span>
            </Link>
          );
        })}
      </nav>

      {/* Listings or honest empty state (feedback persists even after removing last item in filter) */}
      <MyListingsClient items={serialized} group={group} totalCount={counts.all} />
    </AccountShell>
  );
}
