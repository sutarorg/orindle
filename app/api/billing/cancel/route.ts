import { NextResponse } from 'next/server';
import { asViewer } from '@/lib/server/db';
import { isConfigured, paymentsGate } from '@/lib/server/env';
import { cancelAtCycleEnd, RazorpayApiError } from '@/lib/billing/razorpay';
import { errorCode, errorMessage } from '@/lib/errors';
import { limit, sameOrigin } from '@/lib/server/request';
import { logError } from '@/lib/server/log';
import { getViewer } from '@/lib/server/session';

const reply = (status: number, body: Record<string, unknown>) => NextResponse.json(body, { status, headers: { 'Cache-Control': 'no-store' } });

type Row = { id: string; provider_subscription_id: string; current_period_end: Date | null };

/**
 * Cancels at the end of the paid period only (cancel_at_cycle_end: true).
 * Immediate cancellation and refunds are operator actions; no refund is promised here.
 */
export async function POST(request: Request) {
  if (!sameOrigin(request)) return reply(403, { status: 'rejected', message: 'Cross-site requests are not accepted.' });
  if (!isConfigured()) return reply(503, { status: 'unavailable', message: 'Billing is unavailable. Nothing was changed.' });
  try {
    const gate = paymentsGate();
    if (!gate.open) return reply(403, { status: 'unavailable', reason: gate.reason, message: 'Subscription changes are unavailable right now. Nothing was changed.' });
    const viewer = await getViewer();
    if (!viewer?.verified) return reply(401, { status: 'unauthenticated', message: 'Sign in to continue.' });
    await limit(`billing-cancel:${viewer.id}`, 10, 3600);

    const [attempt] = await asViewer(viewer, (q) => q<Row>(
      `select id, provider_subscription_id, current_period_end from public.subscriptions
       where user_id = $1 and provider = 'razorpay' and provider_subscription_id is not null
         and status in ('pending','authenticated','active','past_due')
       order by provider_attached_at desc limit 1`, [viewer.id]));
    if (!attempt) return reply(404, { status: 'not_found', message: 'There is no cancellable subscription on this account.' });

    try {
      await cancelAtCycleEnd(attempt.provider_subscription_id);
    } catch (error) {
      // Already cancelled at the provider still means "cancelled at cycle end" for this user.
      if (!(error instanceof RazorpayApiError && /cancel/i.test(`${error.code} ${error.message}`))) throw error;
    }
    await asViewer(viewer, (q) => q('select public.request_subscription_cancel($1)', [attempt.id]));
    return reply(200, {
      status: 'cancel_scheduled',
      periodEnd: attempt.current_period_end?.toISOString() ?? null,
      message: 'Your subscription will not renew. Premium stays until the end of the paid period shown on your Subscription page.',
    });
  } catch (error) {
    if (errorCode(error) === 'rate_limited') return reply(429, { status: 'rate_limited', message: errorMessage(error) });
    if (['not_found'].includes(errorCode(error))) return reply(404, { status: 'not_found', message: errorMessage(error) });
    if (error instanceof RazorpayApiError) {
      logError('billing-cancel', error);
      return reply(502, { status: 'provider_error', message: 'The payment provider could not be reached. Nothing was changed.' });
    }
    const id = logError('billing-cancel', error);
    return reply(500, { status: 'error', message: `The subscription could not be changed. Reference ${id}.` });
  }
}
