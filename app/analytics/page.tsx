import type { Metadata } from 'next';
import Link from 'next/link';
import { BarChart3, Eye, Lock, MessageSquare, Trophy } from 'lucide-react';
import { AccountShell } from '@/components/page-shell';
import { AnalyticsChart } from '@/components/account/analytics-chart';
import { AnalyticsListings } from '@/components/account/analytics-listings';
import { requireViewer } from '@/lib/server/session';
import { asViewer } from '@/lib/server/db';
import { buildDailySeries30, formatDisplayDate, type ListingPerformanceRow } from '@/lib/analytics-series';

export const metadata: Metadata = { title: 'Analytics', robots: { index: false, follow: false } };

type PlanRow = { plan: 'free' | 'premium' };
type TodayRow = { today_iso: string };
type DailyViewRow = { day: string; views: number };
type DailyEnquiryRow = { day: string; enquiries: number };
type ListingRow = {
  id: string;
  slug: string;
  title: string;
  status: string;
  image_id: string | null;
  views: number;
  enquiries: number;
};

export default async function AnalyticsPage() {
  const viewer = await requireViewer('/analytics');

  // Premium gating is preserved strictly: Free users never receive Premium analytics data.
  const data = await asViewer(viewer, async (q) => {
    const [plan] = await q<PlanRow>('select plan from public.my_plan()');
    if (plan?.plan !== 'premium') return null;

    const [[todayRow], viewDaily, enquiryDaily, listings] = await Promise.all([
      q<TodayRow>("select to_char(current_date, 'YYYY-MM-DD') as today_iso"),
      q<DailyViewRow>(
        `select to_char(v.day, 'YYYY-MM-DD') as day, sum(v.views)::int as views
         from public.listing_view_daily v
         join public.listings l on l.id = v.listing_id
         where l.owner_id = $1
           and l.status <> 'archived'
           and v.day > current_date - 30
         group by v.day
         order by v.day`,
        [viewer.id]
      ),
      q<DailyEnquiryRow>(
        `select to_char(e.created_at::date, 'YYYY-MM-DD') as day, count(*)::int as enquiries
         from public.enquiries e
         join public.listings l on l.id = e.listing_id
         where l.owner_id = $1
           and e.seller_id = $1
           and l.status <> 'archived'
           and e.created_at > now() - interval '30 days'
         group by e.created_at::date
         order by e.created_at::date`,
        [viewer.id]
      ),
      q<ListingRow>(
        `select l.id, l.slug, l.title, l.status,
                (select i.id from public.listing_images i where i.listing_id = l.id order by i.position limit 1) as image_id,
                (select coalesce(sum(v.views), 0)::int from public.listing_view_daily v where v.listing_id = l.id and v.day > current_date - 30) as views,
                (select count(*)::int from public.enquiries e where e.listing_id = l.id and e.seller_id = $1 and e.created_at > now() - interval '30 days') as enquiries
         from public.listings l
         where l.owner_id = $1
           and l.status <> 'archived'
         order by l.updated_at desc
         limit 100`,
        [viewer.id]
      ),
    ]);

    return {
      todayIso: todayRow?.today_iso ?? new Date().toISOString().slice(0, 10),
      viewDaily,
      enquiryDaily,
      listings,
    };
  });

  if (!data) {
    return (
      <AccountShell
        current="/analytics"
        title="Analytics"
        description="Understand how buyers discover your listings and which ads generate genuine enquiries."
        meta={<span className="acct-badge acct-badge-neutral">Free plan · Premium feature</span>}
      >
        <section className="acct-card acct-card-accent" aria-labelledby="analytics-gate-heading" style={{ maxWidth: 680, marginInline: 'auto', padding: '32px 24px' }}>
          <div className="empty-icon" style={{ margin: '0 auto 14px' }} aria-hidden="true">
            <Lock size={22} />
          </div>
          <h2 id="analytics-gate-heading" className="acct-card-title" style={{ fontSize: 22, textAlign: 'center' }}>
            Listing analytics are included with Premium
          </h2>
          <p className="acct-card-desc" style={{ maxWidth: '52ch', margin: '10px auto 20px', textAlign: 'center', fontSize: 14 }}>
            ORINDLE tracks real daily views (one per visitor per listing per day, excluding your own visits) and genuine buyer enquiries. Upgrade to Premium to see your 30-day daily trends and listing-by-listing performance.
          </p>

          <div className="subscription-terms-grid" style={{ marginBottom: 22 }}>
            <div className="subscription-term-item">
              <h3><Eye size={15} aria-hidden="true" style={{ verticalAlign: 'text-bottom', marginRight: 4 }} /> Real daily views</h3>
              <p>See actual view counts per day from real visitors.</p>
            </div>
            <div className="subscription-term-item">
              <h3><MessageSquare size={15} aria-hidden="true" style={{ verticalAlign: 'text-bottom', marginRight: 4 }} /> Genuine enquiries</h3>
              <p>Track which listings prompt buyers to reach out.</p>
            </div>
            <div className="subscription-term-item">
              <h3><BarChart3 size={15} aria-hidden="true" style={{ verticalAlign: 'text-bottom', marginRight: 4 }} /> Per-listing breakdown</h3>
              <p>Compare every ad side by side and sort by performance.</p>
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 10 }}>
            <Link className="acct-btn acct-btn-primary" href="/subscription">
              Explore Premium on Subscription
            </Link>
            <Link className="acct-btn acct-btn-outline" href="/pricing">
              Compare plans
            </Link>
          </div>
        </section>
      </AccountShell>
    );
  }

  const series = buildDailySeries30(data.todayIso, data.viewDaily, data.enquiryDaily);
  const totalViews = series.reduce((sum, p) => sum + p.views, 0);
  const totalEnquiries = series.reduce((sum, p) => sum + p.enquiries, 0);
  const rangeStart = series[0]?.date ?? data.todayIso;
  const rangeEnd = series[series.length - 1]?.date ?? data.todayIso;

  const listingRows: ListingPerformanceRow[] = data.listings;
  const topListing = [...listingRows]
    .filter((l) => l.views > 0 || l.enquiries > 0)
    .sort((a, b) => b.views - a.views || b.enquiries - a.enquiries)[0] ?? null;

  return (
    <AccountShell
      current="/analytics"
      title="Analytics"
      description="Real 30-day views and buyer enquiries for your own listings. One view per visitor per listing per day; your own visits are excluded."
      meta={
        <>
          <span className="acct-badge acct-badge-forest">Last 30 days</span>
          <span className="acct-badge acct-badge-neutral">
            {formatDisplayDate(rangeStart)} – {formatDisplayDate(rangeEnd)}
          </span>
        </>
      }
    >
      {/* Genuine summary cards */}
      <section className="analytics-summary-grid" aria-label="30-day summary">
        <div className="analytics-stat-card">
          <span className="analytics-stat-label">
            <Eye size={16} aria-hidden="true" /> Views (last 30 days)
          </span>
          <strong className="analytics-stat-value">{totalViews.toLocaleString('en-IN')}</strong>
          <span className="analytics-stat-sub">Across {listingRows.length} {listingRows.length === 1 ? 'listing' : 'listings'}</span>
        </div>

        <div className="analytics-stat-card">
          <span className="analytics-stat-label">
            <MessageSquare size={16} aria-hidden="true" /> Enquiries (last 30 days)
          </span>
          <strong className="analytics-stat-value">{totalEnquiries.toLocaleString('en-IN')}</strong>
          <span className="analytics-stat-sub">Genuine enquiries received</span>
        </div>

        <div className="analytics-stat-card">
          <span className="analytics-stat-label">
            <Trophy size={16} aria-hidden="true" /> Most viewed listing (30 days)
          </span>
          {topListing ? (
            <>
              <strong className="analytics-stat-value" style={{ fontSize: 20, lineHeight: 1.25 }}>
                {topListing.title}
              </strong>
              <span className="analytics-stat-sub">
                {topListing.views} {topListing.views === 1 ? 'view' : 'views'} · {topListing.enquiries}{' '}
                {topListing.enquiries === 1 ? 'enquiry' : 'enquiries'}
              </span>
            </>
          ) : (
            <>
              <strong className="analytics-stat-value" style={{ fontSize: 20, color: 'var(--text-600)' }}>
                No activity yet
              </strong>
              <span className="analytics-stat-sub">Appears once a listing receives views or enquiries</span>
            </>
          )}
        </div>
      </section>

      {/* Lightweight responsive SVG chart + accessible daily data table */}
      <AnalyticsChart series={series} />

      {/* Responsive per-listing performance list with sorting */}
      <AnalyticsListings listings={listingRows} />
    </AccountShell>
  );
}
