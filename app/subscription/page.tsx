import type { Metadata } from 'next';
import Link from 'next/link';
import { headers } from 'next/headers';
import { AlertTriangle, Check, CheckCircle2, CreditCard, RefreshCw, ShieldCheck } from 'lucide-react';
import { AccountShell } from '@/components/page-shell';
import { CancelButton, CheckoutButton } from '@/components/billing/subscription-controls';
import { requireViewer } from '@/lib/server/session';
import { asViewer } from '@/lib/server/db';
import { env, paymentsGate } from '@/lib/server/env';
import { pricing } from '@/lib/marketplace';
import { PREMIUM_MONTHLY_PRICE, formatINR } from '@/lib/billing/money';
import { deriveSubscriptionPhase, formatPeriodDate } from '@/lib/subscription-status';

export const metadata: Metadata = {
  title: 'Subscription',
  description: 'Compare ORINDLE Free and Premium seller plans, see your current listing allowance, and manage your subscription.',
  robots: { index: false, follow: false },
};

type PlanRow = { plan: 'free' | 'premium'; quota: number; active_count: number };
type SubscriptionRow = {
  id: string;
  status: 'created' | 'authenticated' | 'active' | 'pending' | 'past_due' | 'halted' | 'cancelled' | 'completed' | 'expired';
  idempotency_key: string;
  provider_subscription_id: string | null;
  checkout_verified_at: Date | null;
  cancel_at_period_end: boolean;
  current_period_end: Date | null;
};

export default async function SubscriptionPage() {
  const viewer = await requireViewer('/subscription');
  const [planRows, subscriptionRows] = await asViewer(viewer, (q) =>
    Promise.all([
      q<PlanRow>('select plan, quota, active_count from public.my_plan()'),
      q<SubscriptionRow>(
        `select id, status, idempotency_key, provider_subscription_id, checkout_verified_at, cancel_at_period_end, current_period_end
         from public.my_subscription()`
      ),
    ])
  );

  const plan = planRows[0] ?? { plan: 'free' as const, quota: 10, active_count: 0 };
  const subscription = subscriptionRows[0] ?? null;
  const gate = paymentsGate();
  const nonce = (await headers()).get('x-nonce') ?? undefined;
  const keyId = env().razorpay.keyId ?? '';
  const now = new Date();
  const phase = deriveSubscriptionPhase(plan, subscription, gate, now);
  const periodEnd = formatPeriodDate(subscription?.current_period_end);
  const premiumPriceLabel = formatINR(PREMIUM_MONTHLY_PRICE).replace(/\.00$/, '');

  const freePlan = pricing[0];
  const premiumPlan = pricing[1];

  const resumeState = subscription && ['created', 'authenticated', 'pending'].includes(subscription.status) && !subscription.checkout_verified_at
    ? { idempotencyKey: subscription.idempotency_key, providerSubscriptionId: subscription.provider_subscription_id }
    : undefined;

  return (
    <AccountShell
      current="/subscription"
      title="Subscription"
      description="Compare Free and Premium seller plans, check your real listing allowance, and manage your plan status."
      meta={
        <>
          <span className={`acct-badge ${plan.plan === 'premium' ? 'acct-badge-forest' : 'acct-badge-neutral'}`}>
            {plan.plan === 'premium' ? 'Premium plan' : 'Free plan'}
          </span>
          <span className="acct-badge acct-badge-neutral">
            {plan.active_count} of {plan.quota} active listings used
          </span>
        </>
      }
      action={
        <Link className="acct-btn acct-btn-outline" href="/billing">
          <CreditCard size={16} aria-hidden="true" /> Billing history
        </Link>
      }
    >
      {/* Current plan & subscription state overview */}
      <section className="acct-card acct-card-accent subscription-status-bar" aria-label="Current plan status">
        <div className="subscription-status-left">
          {plan.plan === 'premium' && periodEnd ? (
            <>
              <span className="acct-badge acct-badge-success">
                <CheckCircle2 size={13} aria-hidden="true" /> Premium active
              </span>
              <span style={{ fontSize: 14, color: 'var(--text-900)', fontWeight: 650 }}>
                {subscription?.cancel_at_period_end
                  ? `Active until ${periodEnd} · will not renew after this date.`
                  : `Paid through ${periodEnd} · renews automatically each month.`}
              </span>
            </>
          ) : phase === 'renewal_issue' && periodEnd ? (
            <>
              <span className="acct-badge acct-badge-warn">
                <AlertTriangle size={13} aria-hidden="true" /> Renewal attention needed
              </span>
              <span style={{ fontSize: 14, color: 'var(--text-900)' }}>
                Your Premium listing allowance stays available until {periodEnd}, but the latest renewal did not complete. Check <Link className="text-link" href="/billing">Billing</Link>.
              </span>
            </>
          ) : phase === 'awaiting_first_invoice' ? (
            <>
              <span className="acct-badge acct-badge-info">Payment authorized</span>
              <span style={{ fontSize: 14, color: 'var(--text-900)' }}>
                Payment authorization was received. Premium activates automatically as soon as the provider confirms the first captured payment.
              </span>
            </>
          ) : phase === 'checkout_in_progress' ? (
            <>
              <span className="acct-badge acct-badge-info">Checkout in progress</span>
              <span style={{ fontSize: 14, color: 'var(--text-900)' }}>
                You have an unfinished Premium checkout attempt. Resume inside the Premium card below or check <Link className="text-link" href="/billing">Billing</Link>.
              </span>
            </>
          ) : phase === 'checkout_failed' ? (
            <>
              <span className="acct-badge acct-badge-warn">Previous subscription ended</span>
              <span style={{ fontSize: 14, color: 'var(--text-900)' }}>
                Your account is on the Free plan ({plan.active_count} of {plan.quota} active listings used). Any verified past payments appear in <Link className="text-link" href="/billing">Billing</Link>.
              </span>
            </>
          ) : (
            <>
              <span className="acct-badge acct-badge-neutral">Free plan active</span>
              <span style={{ fontSize: 14, color: 'var(--text-900)' }}>
                You are using {plan.active_count} of {plan.quota} active listings included with Free.
              </span>
            </>
          )}
        </div>
      </section>

      {/* Two aligned Free & Premium cards with CTA directly inside the Premium card */}
      <section className="subscription-plans-grid" aria-label="Seller plans">
        {/* Free plan card */}
        <article className="subscription-plan-card" aria-labelledby="plan-free-heading">
          <div>
            <div className="subscription-plan-head">
              <h2 id="plan-free-heading" className="acct-card-title" style={{ fontSize: 22 }}>{freePlan.name}</h2>
              {plan.plan === 'free' ? (
                <span className="acct-badge acct-badge-success">Current plan</span>
              ) : (
                <span className="acct-badge acct-badge-neutral">Standard</span>
              )}
            </div>
            <p className="acct-card-desc">{freePlan.emphasis ? 'Expanded seller tools' : 'A simple place to start selling'}</p>
            <div className="subscription-plan-price">
              <strong>{freePlan.price}</strong>
              <span>/ {freePlan.cadence}</span>
            </div>
          </div>

          <ul className="subscription-benefits">
            {freePlan.benefits.map((benefit) => (
              <li key={benefit}>
                <Check size={17} aria-hidden="true" />
                <span>{benefit}</span>
              </li>
            ))}
          </ul>

          <div className="subscription-cta-area">
            {plan.plan === 'free' ? (
              <Link className="acct-btn acct-btn-outline" href="/my-listings">
                Manage listings on Free
              </Link>
            ) : (
              <p className="acct-card-desc" style={{ margin: 0 }}>
                Your Premium plan stays active until {periodEnd ?? 'the end of your current billing period'}. After that, your account returns to the Free plan limits automatically.
              </p>
            )}
          </div>
        </article>

        {/* Premium plan card — purchase / status CTA lives directly inside this card */}
        <article className="subscription-plan-card subscription-plan-card-featured" aria-labelledby="plan-premium-heading">
          <div>
            <div className="subscription-plan-head">
              <h2 id="plan-premium-heading" className="acct-card-title" style={{ fontSize: 22 }}>{premiumPlan.name}</h2>
              {plan.plan === 'premium' ? (
                <span className="acct-badge acct-badge-forest">Current plan</span>
              ) : (
                <span className="acct-badge acct-badge-forest">More seller tools</span>
              )}
            </div>
            <p className="acct-card-desc">Expanded active listing limit, labelled featured placement, storefront and listing analytics</p>
            <div className="subscription-plan-price">
              <strong>{premiumPlan.price}</strong>
              <span>/ {premiumPlan.cadence}</span>
            </div>
          </div>

          <ul className="subscription-benefits">
            {premiumPlan.benefits.map((benefit) => (
              <li key={benefit}>
                <Check size={17} aria-hidden="true" />
                <span>{benefit}</span>
              </li>
            ))}
          </ul>

          <div className="subscription-cta-area">
            {plan.plan === 'premium' && periodEnd ? (
              <>
                <div className="acct-alert acct-alert-success">
                  <CheckCircle2 size={17} aria-hidden="true" />
                  <span>
                    <strong>Premium active.</strong>{' '}
                    {subscription?.cancel_at_period_end
                      ? `Cancelled at period end — active until ${periodEnd}.`
                      : `Renews at ${premiumPriceLabel}/month on ${periodEnd}.`}
                  </span>
                </div>
                {!subscription?.cancel_at_period_end && subscription?.status === 'active' && (
                  <CancelButton />
                )}
                {subscription?.cancel_at_period_end && (
                  <Link className="acct-btn acct-btn-outline" href="/billing">
                    View billing history
                  </Link>
                )}
              </>
            ) : phase === 'awaiting_first_invoice' ? (
              <>
                <div className="acct-alert acct-alert-info">
                  <ShieldCheck size={17} aria-hidden="true" />
                  <span>
                    Authorization received. Your Premium plan will activate once the first invoice payment is verified by the provider.
                  </span>
                </div>
                <Link className="acct-btn acct-btn-outline" href="/subscription">
                  <RefreshCw size={15} aria-hidden="true" /> Refresh status
                </Link>
              </>
            ) : !gate.open ? (
              <>
                <button type="button" className="acct-btn acct-btn-primary" disabled aria-disabled="true">
                  Subscribe to Premium · {premiumPriceLabel}/month
                </button>
                <div className="acct-alert acct-alert-warn" role="status">
                  <AlertTriangle size={16} aria-hidden="true" />
                  <span>
                    <strong>Premium checkout is not open.</strong> No approved payment provider is configured for this environment yet, so nothing can be charged. You can keep using the Free plan in the meantime.
                  </span>
                </div>
              </>
            ) : (
              <CheckoutButton
                nonce={nonce}
                keyId={keyId}
                resume={resumeState}
                buttonLabel={
                  resumeState
                    ? `Resume Premium checkout · ${premiumPriceLabel}/month`
                    : `Subscribe to Premium · ${premiumPriceLabel}/month`
                }
              />
            )}
          </div>
        </article>
      </section>

      {/* Transparent recurring billing, cancellation & direct buyer-seller terms — no dark patterns */}
      <section className="acct-card" aria-labelledby="subscription-terms-heading">
        <div className="acct-card-header">
          <div>
            <h2 id="subscription-terms-heading" className="acct-card-title">Clear billing &amp; marketplace terms</h2>
            <p className="acct-card-desc">No hidden fees, no commission on sales, and no confusing cancellation steps.</p>
          </div>
        </div>

        <div className="subscription-terms-grid">
          <div className="subscription-term-item">
            <h3>Recurring billing</h3>
            <p>
              Premium is billed at <strong>{premiumPriceLabel} per month</strong> through Razorpay once payments are open. There is no annual lock-in and no per-sale commission.
            </p>
          </div>
          <div className="subscription-term-item">
            <h3>Cancel anytime</h3>
            <p>
              If you cancel Premium, your plan remains active through the end of the paid month and then moves cleanly to Free limits without deleting your listings.
            </p>
          </div>
          <div className="subscription-term-item">
            <h3>Direct buyer–seller deals</h3>
            <p>
              Buyers pay sellers directly. ORINDLE never handles item purchase payments, deposits, or escrow — a Premium subscription covers seller listing tools only.
            </p>
          </div>
        </div>
      </section>
    </AccountShell>
  );
}
