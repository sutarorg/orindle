import { NextResponse } from 'next/server';
import { z } from 'zod';
import { asViewer } from '@/lib/server/db';
import { env, isConfigured, paymentsGate } from '@/lib/server/env';
import { fetchSubscription, RazorpayApiError, verifySubscriptionCheckoutSignature } from '@/lib/billing/razorpay';
import { errorCode } from '@/lib/errors';
import { limit, sameOrigin } from '@/lib/server/request';
import { logError } from '@/lib/server/log';
import { getViewer } from '@/lib/server/session';
import { readBody } from '@/lib/server/body';

const reply = (status: number, body: Record<string, unknown>) => NextResponse.json(body, { status, headers: { 'Cache-Control': 'no-store' } });
const proof = z.object({
  paymentId: z.string().regex(/^[A-Za-z0-9_]{1,100}$/, 'Invalid payment reference.'),
  signature: z.string().regex(/^[0-9a-fA-F]{64}$/, 'Invalid signature.'),
});

type Row = { id: string; provider_subscription_id: string; status: string; current_period_end: Date | null };

/**
 * Confirms the browser callback against the server-stored subscription id.
 * The response never claims entitlement: Premium follows only the verified paid ledger.
 */
export async function POST(request: Request) {
  if (!sameOrigin(request)) return reply(403, { status: 'rejected', message: 'Cross-site requests are not accepted.' });
  if (!isConfigured()) return reply(503, { status: 'unavailable', message: 'Billing is unavailable.' });
  try {
    const gate = paymentsGate();
    if (!gate.open || !gate.mode) return reply(403, { status: 'unavailable', reason: gate.reason, message: 'Premium checkout is not open.' });
    const viewer = await getViewer();
    if (!viewer?.verified) return reply(401, { status: 'unauthenticated', message: 'Sign in to continue.' });
    await limit(`billing-verify:${viewer.id}`, 20, 3600);
    const input = proof.parse(JSON.parse((await readBody(request, 4_000)).toString('utf8')));

    const [attempt] = await asViewer(viewer, (q) => q<Row>(
      `select id, provider_subscription_id, status, current_period_end from public.subscriptions
       where user_id = $1 and provider = 'razorpay' and provider_subscription_id is not null
         and status in ('pending','authenticated','active','past_due')
       order by provider_attached_at desc limit 1`, [viewer.id]));
    if (!attempt) return reply(404, { status: 'not_found', message: 'No checkout is in progress.' });

    // The subscription id comes from the server-side attempt, never from the browser.
    if (!verifySubscriptionCheckoutSignature(input.paymentId, attempt.provider_subscription_id, input.signature, env().razorpay.keySecret ?? '')) {
      return reply(401, { status: 'invalid_signature', message: 'This payment could not be verified. Nothing was activated.' });
    }

    const providerSubscription = await fetchSubscription(attempt.provider_subscription_id);
    if (providerSubscription.plan_id !== env().razorpay.planId) {
      logError('billing-verify', new Error('ORD:plan_mismatch'));
      return reply(409, { status: 'plan_mismatch', message: 'This payment does not match the Premium plan. Nothing was activated.' });
    }
    await asViewer(viewer, (q) => q('select public.mark_checkout_verified($1)', [attempt.id]));

    const [fresh] = await asViewer(viewer, (q) => q<Row>(
      'select id, provider_subscription_id, status, current_period_end from public.subscriptions where id = $1', [attempt.id]));
    const paidNow = Boolean(fresh && (fresh.status === 'active' || fresh.status === 'past_due') && fresh.current_period_end && fresh.current_period_end > new Date());
    return reply(200, {
      status: 'verified',
      // Truthful states only: a paid period is granted by the verified ledger, not by this callback.
      state: paidNow ? 'premium_active' : 'awaiting_first_charge',
      message: paidNow
        ? 'Premium is active for the paid period shown on your Subscription page.'
        : 'Payment authorization received. Premium will activate after the first payment is confirmed.',
      periodEnd: paidNow && fresh?.current_period_end ? fresh.current_period_end.toISOString() : null,
    });
  } catch (error) {
    if (error instanceof z.ZodError) return reply(400, { status: 'rejected', message: error.issues.map((i) => i.message).join(' ') });
    if (errorCode(error) === 'rate_limited') return reply(429, { status: 'rate_limited', message: 'Too many attempts. Please wait and try again.' });
    if (error instanceof RazorpayApiError) {
      logError('billing-verify', error);
      return reply(502, { status: 'provider_error', message: 'The payment provider could not be reached. Your payment is not confirmed yet.' });
    }
    const id = logError('billing-verify', error);
    return reply(500, { status: 'error', message: `The payment could not be verified yet. Reference ${id}.` });
  }
}
