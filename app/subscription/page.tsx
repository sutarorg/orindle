import type { Metadata } from 'next';
import Link from 'next/link';
import { headers } from 'next/headers';
import { AccountShell } from '@/components/page-shell';
import { pricing } from '@/lib/marketplace';
import { requireViewer } from '@/lib/server/session';
import { asViewer } from '@/lib/server/db';
import { env, paymentsGate } from '@/lib/server/env';
import { CancelButton, CheckoutButton } from '@/components/billing/subscription-controls';

export const metadata: Metadata = { title: 'Subscription', robots: { index: false, follow: false } };

type SubRow = {
  id: string; status: string; current_period_end: Date | null; cancel_at_period_end: boolean;
  checkout_verified_at: Date | null; provider: string; mode: string; created_at: Date;
  has_provider_subscription: boolean; provider_subscription_id: string | null; idempotency_key: string | null;
};

const formatDate = (value: Date) => value.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });

export default async function SubscriptionPage() {
  const viewer = await requireViewer('/subscription');
  const [plan] = await asViewer(viewer, (q) => q<{ plan: string; quota: number; active_count: number }>('select * from public.my_plan()'));
  const gate = paymentsGate();
  const [sub] = await asViewer(viewer, (q) => q<SubRow>('select * from public.my_subscription()'));
  const nonce = (await headers()).get('x-nonce') ?? undefined;
  const keyId = env().razorpay.keyId ?? '';
  const period = sub?.current_period_end ?? null;
  const periodText = period ? formatDate(period) : null;

  const statusPanel = () => {
    if (!gate.open) {
      return <div className="notice" role="status"><p><strong>Premium checkout is not open.</strong> No payment provider has approved this service yet, so nothing can be charged.</p></div>;
    }
    if (plan!.plan === 'premium' && period) {
      return <div className="content-panel">
        <h2>Premium is active</h2>
        <p>Paid through <strong>{periodText}</strong>. It renews automatically each month until you cancel; buyers always pay sellers directly — ORINDLE never handles purchase payments.</p>
        {sub?.cancel_at_period_end
          ? <p role="status">Your subscription will not renew. Premium stays until <strong>{periodText}</strong>.</p>
          : <CancelButton />}
      </div>;
    }
    if (sub && (sub.status === 'pending' || sub.status === 'authenticated')) {
      if (sub.checkout_verified_at) {
        return <div className="notice" role="status"><p><strong>Payment authorization received; Premium will activate after the first payment is confirmed.</strong> Nothing is charged again until the paid period begins. <Link className="text-link" href="/subscription">Refresh</Link></p></div>;
      }
      return <div className="content-panel">
        <h2>Checkout in progress</h2>
        <p>Finish the secure payment window to authorise Premium.</p>
        <CheckoutButton nonce={nonce} keyId={keyId} resume={sub.idempotency_key ? { idempotencyKey: sub.idempotency_key, providerSubscriptionId: sub.provider_subscription_id } : undefined} />
      </div>;
    }
    // No attempt, an expired one, or a cancelled one whose paid period has ended: start fresh.
    return <div className="content-panel">
      <h2>Start Premium</h2>
      <p>₹499 per month for up to 30 active listings, featured placement, a dedicated storefront, analytics and priority support. Recurring billing is handled by our payment provider; you can cancel any time and keep Premium until the end of the paid period.</p>
      <CheckoutButton nonce={nonce} keyId={keyId} resume={sub && (sub.status === 'created') && sub.idempotency_key ? { idempotencyKey: sub.idempotency_key, providerSubscriptionId: sub.provider_subscription_id } : undefined} />
    </div>;
  };

  return <AccountShell current="/subscription" title="Subscription">
    <div className="content-panel"><h2>Current plan: {plan!.plan === 'premium' ? 'Premium' : 'Free'}</h2><p>{plan!.active_count} of {plan!.quota} active listings used.</p></div>
    {statusPanel()}
    <div className="pricing-grid subscription-plan-grid">{pricing.map((p) => <article className={`plan-card ${p.emphasis ? 'featured' : ''}`} key={p.name}><h2>{p.name}</h2><p className="plan-price">{p.price} <small>/ {p.cadence}</small></p><ul>{p.benefits.map((b) => <li key={b}>{b}</li>)}</ul></article>)}</div>
    <p><Link className="text-link" href="/billing">Billing history</Link></p>
  </AccountShell>;
}
