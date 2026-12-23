import { NextResponse } from 'next/server';
import { asService } from '@/lib/server/db';
import { readBody } from '@/lib/server/body';
import { env, isConfigured } from '@/lib/server/env';
import { mapWebhookEvent, parseWebhook, verifyWebhookSignature } from '@/lib/billing/razorpay';
import { logError } from '@/lib/server/log';

export const dynamic = 'force-dynamic';

const reply = (status: number, body: Record<string, unknown>) => NextResponse.json(body, { status, headers: { 'Cache-Control': 'no-store' } });
const MAX_BODY = 200_000;

type Target = { user_id: string; mode: string; plan: string | null };

/**
 * Razorpay webhook: raw bytes verified before parsing, durable receipt before processing,
 * idempotent on x-razorpay-event-id, and entitlement only through private.apply_payment_event.
 */
export async function POST(request: Request) {
  const { webhookSecret, keyId, planId, mode } = env().razorpay;
  if (!isConfigured() || !keyId || !webhookSecret || !planId || !mode) return reply(503, { status: 'unavailable' });
  let raw: Buffer;
  try { raw = await readBody(request, MAX_BODY); }
  catch { return reply(413, { status: 'too_large' }); }
  if (!verifyWebhookSignature(raw, request.headers.get('x-razorpay-signature'), webhookSecret)) {
    return reply(401, { status: 'invalid_signature' });
  }
  const eventId = request.headers.get('x-razorpay-event-id');
  const event = parseWebhook(raw, eventId);
  if (!event) return reply(400, { status: 'invalid_payload' });

  try {
    // 1. Durable receipt first: a crash after this point is retried, never lost.
    const receipt = await asService((q) => q<{ r: string }>(
      'select private.receive_payment_event($1,$2,$3,$4,$5) as r',
      ['razorpay', event.id, event.type, event.occurredAt, JSON.stringify(event.detail)]));
    const state = receipt[0]!.r;
    if (state === 'duplicate') return reply(200, { status: 'duplicate' });

    // 2. Map to the provider-neutral ledger contract; unsupported events are recorded and ignored.
    const mapped = mapWebhookEvent(event);
    if (mapped.disposition === 'ignore') {
      await asService((q) => q('select private.finish_payment_event($1,$2,$3,$4)', ['razorpay', event.id, 'ignored', mapped.reason]));
      return reply(200, { status: 'ignored', reason: mapped.reason });
    }

    // 3. Bind the event to our row, environment and approved plan before any state change.
    const targets = await asService((q) => q<Target>('select * from private.subscription_target($1,$2)', ['razorpay', mapped.providerSub]));
    const target = targets[0];
    if (!target) {
      await asService((q) => q('select private.finish_payment_event($1,$2,$3,$4)', ['razorpay', event.id, 'failed', 'unknown_subscription']));
      return reply(200, { status: 'ignored', reason: 'unknown_subscription' });
    }
    if (target.mode !== mode || mapped.planId !== planId || (target.plan !== null && target.plan !== planId)) {
      const reason = target.mode !== mode ? 'mode_mismatch' : 'plan_mismatch';
      await asService((q) => q('select private.finish_payment_event($1,$2,$3,$4)', ['razorpay', event.id, 'failed', reason]));
      return reply(200, { status: 'ignored', reason });
    }

    // 4. Apply through the single audited applier (amount, currency, invoice, plan enforced in SQL).
    const applied = await asService((q) => q<{ r: string }>(
      `select private.apply_payment_event($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) as r`,
      ['razorpay', event.id, mapped.providerSub, target.user_id, mapped.kind, mapped.amount, mapped.currency,
        event.occurredAt, mapped.periodEnd, mapped.invoiceId, planId]));
    return reply(200, { status: applied[0]!.r });
  } catch (error) {
    // The receipt above is durable: returning 5xx makes Razorpay retry (exponential backoff, 24 h).
    const id = logError('razorpay-webhook', error);
    return reply(500, { status: 'error', reference: id });
  }
}
