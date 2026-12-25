export type SubscriptionPlanState = {
  plan: 'free' | 'premium';
  quota: number;
  active_count: number;
};

export type SubscriptionRowState = {
  status: 'created' | 'authenticated' | 'active' | 'pending' | 'past_due' | 'halted' | 'cancelled' | 'completed' | 'expired';
  checkout_verified_at: Date | string | null;
  cancel_at_period_end: boolean;
  current_period_end: Date | string | null;
} | null;

export type SubscriptionGateState = {
  open: boolean;
  mode: string | null;
  reason: string;
};

export type SubscriptionUiPhase =
  | 'active_premium'
  | 'active_premium_cancelling'
  | 'renewal_issue'
  | 'awaiting_first_invoice'
  | 'checkout_in_progress'
  | 'checkout_failed'
  | 'free_gate_closed'
  | 'free_ready';

export function deriveSubscriptionPhase(
  plan: SubscriptionPlanState,
  subscription: SubscriptionRowState,
  gate: SubscriptionGateState,
  now: Date = new Date()
): SubscriptionUiPhase {
  const periodEnd = subscription?.current_period_end ? new Date(subscription.current_period_end) : null;
  const period = periodEnd && periodEnd.getTime() > now.getTime() ? periodEnd : null;

  if (plan.plan === 'premium' && period) {
    return subscription?.cancel_at_period_end ? 'active_premium_cancelling' : 'active_premium';
  }
  if (subscription?.status === 'past_due' && period) {
    return 'renewal_issue';
  }
  if (
    (subscription?.status === 'created' || subscription?.status === 'authenticated' || subscription?.status === 'pending') &&
    subscription.checkout_verified_at
  ) {
    return 'awaiting_first_invoice';
  }
  if (subscription && ['created', 'authenticated', 'pending'].includes(subscription.status)) {
    return 'checkout_in_progress';
  }
  if (subscription && ['halted', 'expired'].includes(subscription.status)) {
    return 'checkout_failed';
  }
  if (!gate.open) {
    return 'free_gate_closed';
  }
  return 'free_ready';
}

export function formatPeriodDate(date: Date | string | null | undefined): string | null {
  if (!date) return null;
  const d = typeof date === 'string' ? new Date(date) : date;
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Kolkata' });
}
