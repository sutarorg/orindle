'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { BarChart3, PlusCircle } from 'lucide-react';
import type { ListingPerformanceRow } from '@/lib/analytics-series';

type SortKey = 'views' | 'enquiries' | 'rate' | 'title';

const STATUS_LABEL: Record<string, string> = {
  published: 'Active',
  pending_review: 'Under review',
  draft: 'Draft',
  rejected: 'Rejected',
  paused: 'Paused',
  sold: 'Sold',
  expired: 'Expired',
  removed: 'Removed',
};

export function AnalyticsListings({ listings }: { listings: ListingPerformanceRow[] }) {
  const [sortBy, setSortBy] = useState<SortKey>('views');

  const sorted = useMemo(() => {
    const copy = [...listings];
    copy.sort((a, b) => {
      if (sortBy === 'views') return b.views - a.views || b.enquiries - a.enquiries || a.title.localeCompare(b.title);
      if (sortBy === 'enquiries') return b.enquiries - a.enquiries || b.views - a.views || a.title.localeCompare(b.title);
      if (sortBy === 'rate') {
        const ra = a.views > 0 ? a.enquiries / a.views : -1;
        const rb = b.views > 0 ? b.enquiries / b.views : -1;
        return rb - ra || b.enquiries - a.enquiries || a.title.localeCompare(b.title);
      }
      return a.title.localeCompare(b.title);
    });
    return copy;
  }, [listings, sortBy]);

  if (listings.length === 0) {
    return (
      <section className="acct-card" style={{ textAlign: 'center', padding: '36px 20px' }}>
        <div className="empty-icon" style={{ margin: '0 auto 12px' }} aria-hidden="true">
          <BarChart3 size={22} />
        </div>
        <h2 className="acct-card-title" style={{ fontSize: 19 }}>No listings to measure yet</h2>
        <p className="acct-card-desc" style={{ maxWidth: '46ch', margin: '8px auto 18px' }}>
          Post an ad and once it is live on ORINDLE, real 30-day view and enquiry counts for each listing will appear here.
        </p>
        <Link className="acct-btn acct-btn-primary" href="/post-ad">
          <PlusCircle size={16} aria-hidden="true" /> Post an Ad
        </Link>
      </section>
    );
  }

  return (
    <section className="acct-card" aria-labelledby="analytics-listings-heading">
      <div className="analytics-sort-bar">
        <div>
          <h2 id="analytics-listings-heading" className="acct-card-title">Performance by listing (last 30 days)</h2>
          <p className="acct-card-desc">Real views and received enquiries for each of your own listings.</p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <label htmlFor="analytics-sort" style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-700)' }}>
            Sort by
          </label>
          <select
            id="analytics-sort"
            className="analytics-sort-select"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortKey)}
          >
            <option value="views">Most views</option>
            <option value="enquiries">Most enquiries</option>
            <option value="rate">Highest enquiry rate</option>
            <option value="title">Title A–Z</option>
          </select>
        </div>
      </div>

      <div className="analytics-list">
        <div className="analytics-list-row analytics-list-head" aria-hidden="true">
          <span>Listing</span>
          <span>Views</span>
          <span>Enquiries</span>
          <span>Enquiry rate</span>
        </div>

        {sorted.map((item) => {
          const rate = item.views > 0 ? `${Math.round((item.enquiries / item.views) * 100)}%` : '—';
          const isLive = item.status === 'published';
          return (
            <div key={item.id} className="analytics-list-row">
              <div className="analytics-listing-cell">
                {item.image_id && (
                  <Image
                    className="analytics-listing-thumb"
                    src={`/media/${item.image_id}?thumb=1`}
                    alt=""
                    unoptimized
                    width={48}
                    height={40}
                  />
                )}
                <div style={{ minWidth: 0 }}>
                  <div className="analytics-listing-title">
                    {isLive ? <Link href={`/listing/${item.slug}`}>{item.title}</Link> : item.title}
                  </div>
                  <span className="acct-badge acct-badge-neutral" style={{ marginTop: 4 }}>
                    {STATUS_LABEL[item.status] ?? item.status}
                  </span>
                </div>
              </div>
              <div className="analytics-metric-cell" data-label="Views">
                <span className="analytics-metric-val">{item.views}</span>
              </div>
              <div className="analytics-metric-cell" data-label="Enquiries">
                <span className="analytics-metric-val">{item.enquiries}</span>
              </div>
              <div className="analytics-metric-cell" data-label="Enquiry rate">
                <span className="analytics-metric-val">{rate}</span>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
