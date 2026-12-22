import type { Metadata } from 'next';
import Link from 'next/link';
import { AccountShell } from '@/components/page-shell';
import { pricing } from '@/lib/marketplace';
import { requireViewer } from '@/lib/server/session';
import { asViewer } from '@/lib/server/db';

export const metadata: Metadata = { title: 'Subscription', robots: { index: false, follow: false } };
export default async function SubscriptionPage() {
  const viewer = await requireViewer('/subscription');
  const [plan] = await asViewer(viewer, (q) => q<{ plan: string; quota: number; active_count: number }>('select * from public.my_plan()'));
  return <AccountShell current="/subscription" title="Subscription">
    <div className="content-panel"><h2>Current plan: {plan!.plan === 'premium' ? 'Premium' : 'Free'}</h2><p>{plan!.active_count} of {plan!.quota} active listings used.</p></div>
    <div className="notice" role="status"><p><strong>Premium checkout is not open.</strong> No payment provider has approved this service yet, so nothing can be charged.</p></div>
    <div className="pricing-grid subscription-plan-grid">{pricing.map((p) => <article className={`plan-card ${p.emphasis ? 'featured' : ''}`} key={p.name}><h2>{p.name}</h2><p className="plan-price">{p.price} <small>/ {p.cadence}</small></p><ul>{p.benefits.map((b) => <li key={b}>{b}</li>)}</ul></article>)}</div>
    <p><Link className="text-link" href="/billing">Billing history</Link></p>
  </AccountShell>;
}
