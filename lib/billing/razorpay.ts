import 'server-only';
import { createHmac, timingSafeEqual } from 'node:crypto';
import { env } from '@/lib/server/env';
import { PREMIUM_MONTHLY_PRICE } from './money';

/**
 * Server-only Razorpay Subscriptions adapter.
 * Contracts verified against current official docs (RAZORPAY_INTEGRATION_RESEARCH.md R3–R9):
 * - checkout subscription signature: hmac_sha256(payment_id + "|" + server-side subscription_id, key_secret)
 * - webhook signature: hmac_sha256(raw request body, webhook_secret) in X-Razorpay-Signature
 * No secret in this module ever leaves the server.
 */

const API_BASE = 'https://api.razorpay.com';
const SIGNATURE_LEN = 64;

const hex = (buffer: Buffer) => buffer.toString('hex');

function safeEqualHex(a: string, b: string): boolean {
  if (a.length !== SIGNATURE_LEN || b.length !== SIGNATURE_LEN || !/^[0-9a-f]+$/i.test(a) || !/^[0-9a-f]+$/i.test(b)) return false;
  return timingSafeEqual(Buffer.from(a, 'hex'), Buffer.from(b, 'hex'));
}

/** Subscription checkout verification. `subscriptionId` must come from the server-stored attempt. */
export function verifySubscriptionCheckoutSignature(paymentId: string, subscriptionId: string, signature: string, keySecret: string): boolean {
  if (!paymentId || !subscriptionId || !keySecret) return false;
  const expected = hex(createHmac('sha256', keySecret).update(`${paymentId}|${subscriptionId}`).digest());
  return safeEqualHex(expected, signature ?? '');
}

/** Webhook verification over the exact raw bytes. Never parse before verifying. */
export function verifyWebhookSignature(rawBody: Buffer, signature: string | null, webhookSecret: string): boolean {
  if (!webhookSecret || !signature) return false;
  const expected = hex(createHmac('sha256', webhookSecret).update(rawBody).digest());
  return safeEqualHex(expected, signature);
}

export class RazorpayApiError extends Error {
  constructor(readonly status: number, readonly code: string, message: string) {
    super(message);
  }
}

async function razorpayRequest<T>(method: 'GET' | 'POST', path: string, body?: unknown): Promise<T> {
  const { keyId, keySecret } = env().razorpay;
  if (!keyId || !keySecret) throw new RazorpayApiError(503, 'not_configured', 'Razorpay is not configured.');
  const auth = Buffer.from(`${keyId}:${keySecret}`).toString('base64');
  const response = await fetch(`${API_BASE}${path}`, {
    method,
    headers: { authorization: `Basic ${auth}`, 'content-type': 'application/json', accept: 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
    signal: AbortSignal.timeout(10_000),
    cache: 'no-store',
  });
  const text = await response.text();
  let parsed: unknown = null;
  try { parsed = text ? JSON.parse(text) : null; } catch { /* provider errors are JSON; keep null */ }
  if (!response.ok) {
    const error = (parsed as { error?: { code?: string; description?: string } } | null)?.error;
    // Provider error code/description are safe to surface; never include request headers or secrets.
    throw new RazorpayApiError(response.status, error?.code ?? 'provider_error', error?.description ?? `Razorpay ${response.status}`);
  }
  return parsed as T;
}

export type RazorpayPlan = { id: string; period: string; interval: number; item: { amount: number; currency: string; name: string } };
export type RazorpaySubscription = {
  id: string; plan_id: string; status: string; total_count: number; paid_count: number;
  current_start: number | null; current_end: number | null; start_at: number | null; end_at: number | null; notes?: Record<string, string>;
};
export type RazorpayInvoice = { id: string; status: string; amount: number; currency: string; payment_id?: string | null; period?: { start?: number; end?: number } | null };
export type RazorpayPayment = { id: string; amount: number; amount_refunded: number; currency: string; status: string; invoice_id?: string | null };

export const fetchPlan = () => razorpayRequest<RazorpayPlan>('GET', `/v1/plans/${env().razorpay.planId}`);

/** The plan must be the approved ₹499 monthly INR template or checkout stays closed. */
export function planMatchesContract(plan: RazorpayPlan): boolean {
  return plan.period === 'monthly' && plan.interval === 1 && plan.item.amount === Number(PREMIUM_MONTHLY_PRICE.amountMinor) && plan.item.currency === 'INR';
}

/** Durable-first: the caller has already stored the internal attempt; this only talks to the provider. */
export function createSubscription(attemptId: string) {
  const { planId } = env().razorpay;
  if (!planId) throw new RazorpayApiError(503, 'not_configured', 'No plan is configured.');
  return razorpayRequest<RazorpaySubscription>('POST', '/v1/subscriptions', {
    plan_id: planId,
    total_count: 120, // 10 years of monthly cycles; cancellation ends it earlier. Owner may tighten this.
    quantity: 1,
    customer_notify: true,
    notes: { orindle_ref: attemptId }, // non-sensitive internal reference only
  });
}

export const fetchSubscription = (id: string) => razorpayRequest<RazorpaySubscription>('GET', `/v1/subscriptions/${encodeURIComponent(id)}`);
export const listInvoices = (subscriptionId: string) =>
  razorpayRequest<{ items: RazorpayInvoice[] }>('GET', `/v1/invoices?subscription_id=${encodeURIComponent(subscriptionId)}&count=100`);
export const fetchPayment = (id: string) => razorpayRequest<RazorpayPayment>('GET', `/v1/payments/${encodeURIComponent(id)}`);
/** Only ever called with cancel_at_cycle_end: true for self-service. Immediate cancel is an operator action. */
export const cancelAtCycleEnd = (id: string) =>
  razorpayRequest<RazorpaySubscription>('POST', `/v1/subscriptions/${encodeURIComponent(id)}/cancel`, { cancel_at_cycle_end: true });

/* ----------------------------- webhook parsing ----------------------------- */

export type ParsedWebhook = {
  id: string;
  type: string;
  occurredAt: Date;
  subscription: { id: string; planId: string; status: string; currentEnd: Date | null } | null;
  payment: { id: string; amount: number; amountRefunded: number; currency: string; status: string; invoiceId: string | null } | null;
  detail: Record<string, string | number | null>;
};

const asEpoch = (value: unknown): Date | null => (typeof value === 'number' && Number.isFinite(value) && value > 0 ? new Date(value * 1000) : null);

/**
 * Parses a verified webhook body into a PII-free structure.
 * Returns null when the body is not a recognisable Razorpay event (caller records and ignores).
 * `eventId` comes from the x-razorpay-event-id header, never from the body.
 */
export function parseWebhook(rawBody: Buffer, headerEventId: string | null): ParsedWebhook | null {
  let body: Record<string, unknown>;
  try { body = JSON.parse(rawBody.toString('utf8')) as Record<string, unknown>; } catch { return null; }
  if (typeof body.event !== 'string' || !headerEventId) return null;
  const payload = (body.payload ?? {}) as Record<string, unknown>;
  const subEntity = ((payload.subscription ?? {}) as Record<string, unknown>).entity as Record<string, unknown> | undefined;
  const payEntity = ((payload.payment ?? {}) as Record<string, unknown>).entity as Record<string, unknown> | undefined;
  const sub = subEntity && typeof subEntity.id === 'string'
    ? {
        id: subEntity.id,
        planId: typeof subEntity.plan_id === 'string' ? subEntity.plan_id : '',
        status: typeof subEntity.status === 'string' ? subEntity.status : '',
        currentEnd: asEpoch(subEntity.current_end),
      }
    : null;
  const payment = payEntity && typeof payEntity.id === 'string'
    ? {
        id: payEntity.id,
        amount: typeof payEntity.amount === 'number' ? payEntity.amount : 0,
        amountRefunded: typeof payEntity.amount_refunded === 'number' ? payEntity.amount_refunded : 0,
        currency: typeof payEntity.currency === 'string' ? payEntity.currency : '',
        status: typeof payEntity.status === 'string' ? payEntity.status : '',
        invoiceId: typeof payEntity.invoice_id === 'string' ? payEntity.invoice_id : null,
      }
    : null;
  const occurredAt = asEpoch(body.created_at) ?? new Date();
  return {
    id: headerEventId,
    type: body.event,
    occurredAt,
    subscription: sub,
    payment,
    // Safe evidence only: identifiers, state and money. No customer PII, cards or mandate data.
    detail: {
      event: body.event,
      subscription_id: sub?.id ?? null,
      plan_id: sub?.planId ?? null,
      subscription_status: sub?.status ?? null,
      payment_id: payment?.id ?? null,
      invoice_id: payment?.invoiceId ?? null,
      amount: payment?.amount ?? null,
      currency: payment?.currency ?? null,
      payment_status: payment?.status ?? null,
    },
  };
}

/* ------------------------------ event mapping ------------------------------ */

export type MappedKind =
  | 'payment_succeeded' | 'payment_failed' | 'refund_succeeded' | 'subscription_cancelled'
  | 'subscription_authenticated' | 'subscription_past_due' | 'subscription_resumed' | 'subscription_ended';

export type MappedEvent =
  | {
      disposition: 'apply';
      kind: MappedKind;
      providerSub: string;
      planId: string;
      amount: number | null;
      currency: string | null;
      invoiceId: string | null;
      periodEnd: Date | null;
    }
  | { disposition: 'ignore'; reason: string };

const qualifiesAsPaid = (p: ParsedWebhook['payment']): p is NonNullable<ParsedWebhook['payment']> =>
  Boolean(p && p.status === 'captured' && p.invoiceId && p.amount === Number(PREMIUM_MONTHLY_PRICE.amountMinor) && p.currency === 'INR');

/**
 * Webhook event → ledger mapping. Only a captured 49 900 INR invoice payment grants a period;
 * mandate authentication alone never does. Everything unrecognised is recorded and ignored.
 */
export function mapWebhookEvent(event: ParsedWebhook): MappedEvent {
  const sub = event.subscription;
  const ignore = (reason: string): MappedEvent => ({ disposition: 'ignore', reason });
  if (!sub) return ignore('no_subscription');
  const base = { providerSub: sub.id, planId: sub.planId, amount: null, currency: null, invoiceId: null, periodEnd: null } as const;
  const paid = qualifiesAsPaid(event.payment)
    ? { amount: event.payment.amount, currency: event.payment.currency, invoiceId: event.payment.invoiceId, periodEnd: sub.currentEnd }
    : null;

  switch (event.type) {
    case 'subscription.charged':
      return paid
        ? { disposition: 'apply', kind: 'payment_succeeded', ...base, ...paid }
        : ignore('charged_without_captured_payment');
    case 'subscription.activated':
    case 'subscription.authenticated':
      if (paid) return { disposition: 'apply', kind: 'payment_succeeded', ...base, ...paid };
      // Authorisation/mandate only: record the state, grant nothing.
      return event.type === 'subscription.authenticated'
        ? { disposition: 'apply', kind: 'subscription_authenticated', ...base }
        : ignore('activated_without_payment');
    case 'subscription.pending':
    case 'subscription.halted':
    case 'subscription.paused': {
      const payment = event.payment;
      return payment && payment.status === 'failed' && payment.invoiceId
        ? { disposition: 'apply', kind: 'payment_failed', ...base, amount: payment.amount, currency: payment.currency, invoiceId: payment.invoiceId, periodEnd: sub.currentEnd }
        : { disposition: 'apply', kind: 'subscription_past_due', ...base };
    }
    case 'subscription.cancelled':
      return { disposition: 'apply', kind: 'subscription_cancelled', ...base };
    case 'subscription.resumed':
      return { disposition: 'apply', kind: 'subscription_resumed', ...base };
    case 'subscription.completed':
      return { disposition: 'apply', kind: 'subscription_ended', ...base };
    case 'subscription.updated':
      return ignore('no_state_change');
    case 'payment.refunded':
      // Refund amounts are cumulative on the payment entity; reconciliation applies the safe delta per invoice.
      return ignore('refund_recorded_by_reconciliation');
    default:
      return ignore('unsupported_event');
  }
}
