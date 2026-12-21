import type { Metadata } from 'next';
import Link from 'next/link';
import { Check, Info } from 'lucide-react';
import { pricing } from '@/lib/marketplace';
import { withReturnPath } from '@/lib/auth';

export const metadata: Metadata = { title: 'Subscription', robots: { index: false, follow: false } };

export default function SubscriptionPage() {
  return <>
    <section className="page-intro account-intro"><div className="container page-heading"><span className="eyebrow">SELLER ACCOUNT</span><h1>Subscription</h1><p>Plan terms and service availability.</p></div></section>
    <section className="page-body"><div className="container subscription-page">
      <div className="notice" role="status"><Info size={18} aria-hidden="true"/><p><strong>Subscription management unavailable.</strong> There is no verified account plan or billing provider connected. These published plan terms do not confirm your current plan or any payment.</p></div>
      <div className="pricing-grid subscription-plan-grid">{pricing.map((plan) => <article className={`plan-card ${plan.emphasis ? 'featured' : ''}`} key={plan.name}><h2>{plan.name}</h2><p className="plan-price">{plan.price} <small>/ {plan.cadence}</small></p><ul>{plan.benefits.map((benefit) => <li key={benefit}><Check size={17} aria-hidden="true"/><span>{benefit}</span></li>)}</ul></article>)}</div>
      <div className="account-unavailable-actions"><Link className="button button-outline" href={withReturnPath('/login', '/subscription')}>Sign in</Link><Link className="text-link" href="/pricing">Full plan details</Link></div>
      <p className="account-auth-note">Authentication, checkout, cancellation, billing records, and Premium activation are not connected. Premium is never activated from a browser redirect.</p>
    </div></section>
  </>;
}
