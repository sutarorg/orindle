import type { Metadata } from 'next';
import Link from 'next/link';
import { AccountShell, Empty } from '@/components/page-shell';
import { requireViewer } from '@/lib/server/session';
import { asViewer } from '@/lib/server/db';

export const metadata: Metadata = { title: 'Analytics', robots: { index: false, follow: false } };
export default async function AnalyticsPage() {
  const viewer = await requireViewer('/analytics');
  const data = await asViewer(viewer, async (q) => {
    const [plan] = await q<{ plan: string }>('select plan from public.my_plan()');
    if (plan!.plan !== 'premium') return null;
    return q<{ id: string; title: string; views: number; enquiries: number }>(`select l.id, l.title,
      (select coalesce(sum(views),0)::int from public.listing_view_daily v where v.listing_id = l.id and v.day > current_date - 30) as views,
      (select count(*)::int from public.enquiries e where e.listing_id = l.id and e.created_at > now() - interval '30 days') as enquiries
      from public.listings l where l.owner_id = $1 and l.status <> 'archived' order by views desc limit 100`, [viewer.id]);
  });
  return <AccountShell current="/analytics" title="Analytics" description="Last 30 days. One view per visitor per listing per day; your own visits are excluded.">
    {data === null ? <Empty title="Analytics is a Premium benefit"><Link className="text-link" href="/pricing">See plans</Link></Empty>
      : !data.length ? <Empty title="No listings to measure yet" />
      : <div className="table-scroll"><table className="compare-table"><thead><tr><th scope="col">Listing</th><th scope="col">Views</th><th scope="col">Enquiries</th></tr></thead><tbody>{data.map((r) => <tr key={r.id}><th scope="row">{r.title || 'Untitled'}</th><td>{r.views}</td><td>{r.enquiries}</td></tr>)}</tbody></table></div>}
  </AccountShell>;
}
