import { NextResponse } from 'next/server';
import { z } from 'zod';
import { asViewer } from '@/lib/server/db';
import { env, isConfigured, paymentsGate } from '@/lib/server/env';
import { PREMIUM_MONTHLY_PRICE } from '@/lib/billing/money';
import { createSubscription, fetchPlan, planMatchesContract, RazorpayApiError } from '@/lib/billing/razorpay';
import { errorCode, errorMessage } from '@/lib/errors';
import { limit, sameOrigin } from '@/lib/server/request';
import { logError } from '@/lib/server/log';
import { getViewer } from '@/lib/server/session';
import { readBody } from '@/lib/server/body';

const reply = (status: number, body: Record<string, unknown>) => NextResponse.json(body, { status, headers: { 'Cache-Control': 'no-store' } });
const attemptKey = z.object({ attemptKey: z.uuid() });

type AttemptRow = { id: string; provider_subscription_id: string | null; status: string };

/**
 * Creates the durable attempt first, then the Razorpay subscription, then attaches the provider id.
 * Amount, currency, plan and owner are server-side; the browser receives only checkout essentials.
 */
export async function POST(request: Request) {
  if (!sameOrigin(request)) return reply(403, { status: 'rejected', message: 'Cross-site requests are not accepted.' });
  if (!isConfigured()) return reply(503, { status: 'unavailable', message: 'Billing is unavailable. Nothing was charged.' });
  try {
    const gate = paymentsGate();
    if (!gate.open || !gate.mode) return reply(403, { status: 'unavailable', reason: gate.reason, message: 'Premium checkout is not open. Nothing was charged.' });
    const viewer = await getViewer();
    if (!viewer) return reply(401, { status: 'unauthenticated', message: 'Sign in to continue.' });
    if (!viewer.verified) return reply(403, { status: 'unverified', message: 'Verify your email address first.' });
    await limit(`billing:${viewer.id}`, 5, 3600);
    const input = attemptKey.parse(JSON.parse((await readBody(request, 4_000)).toString('utf8')));

    // The plan must exist and be the approved ₹499 monthly INR contract before anything billable is created.
    const plan = await fetchPlan();
    if (!planMatchesContract(plan)) return reply(503, { status: 'plan_mismatch', message: 'Premium checkout is unavailable right now. Nothing was charged.' });

    const [attempt] = await asViewer(viewer, (q) => q<AttemptRow>(
      'select id, provider_subscription_id, status from public.subscriptions where id = public.start_subscription_attempt($1,$2,$3)',
      [input.attemptKey, gate.mode, env().razorpay.planId],
    ));
    if (!attempt) return reply(500, { status: 'error', message: 'The checkout could not be started. Nothing was charged.' });
    if (attempt.provider_subscription_id) {
      return reply(200, { status: 'created', attemptId: attempt.id, keyId: env().razorpay.keyId, providerSubscriptionId: attempt.provider_subscription_id, amount: Number(PREMIUM_MONTHLY_PRICE.amountMinor), currency: 'INR' });
    }

    const providerSubscription = await createSubscription(attempt.id);
    try {
      await asViewer(viewer, (q) => q('select public.attach_provider_subscription($1,$2)', [attempt.id, providerSubscription.id]));
    } catch (error) {
      // A concurrent retry may have attached first; recover its row instead of failing the user.
      const [existing] = await asViewer(viewer, (q) => q<AttemptRow>('select id, provider_subscription_id, status from public.subscriptions where id = $1', [attempt.id]));
      if (existing?.provider_subscription_id) {
        return reply(200, { status: 'created', attemptId: existing.id, keyId: env().razorpay.keyId, providerSubscriptionId: existing.provider_subscription_id, amount: Number(PREMIUM_MONTHLY_PRICE.amountMinor), currency: 'INR' });
      }
      throw error;
    }
    return reply(201, { status: 'created', attemptId: attempt.id, keyId: env().razorpay.keyId, providerSubscriptionId: providerSubscription.id, amount: Number(PREMIUM_MONTHLY_PRICE.amountMinor), currency: 'INR' });
  } catch (error) {
    if (error instanceof z.ZodError) return reply(400, { status: 'rejected', message: error.issues.map((i) => i.message).join(' ') });
    if (errorCode(error) === 'rate_limited') return reply(429, { status: 'rate_limited', message: errorMessage(error) });
    if (['subscription_open', 'subscription_state', 'subscription_conflict'].includes(errorCode(error))) return reply(409, { status: 'conflict', message: errorMessage(error) });
    if (error instanceof RazorpayApiError) {
      logError('billing-checkout', error);
      return reply(502, { status: 'provider_error', message: 'The payment provider could not be reached. Nothing was charged.' });
    }
    const id = logError('billing-checkout', error);
    return reply(500, { status: 'error', message: `The checkout could not be started. Reference ${id}.` });
  }
}
