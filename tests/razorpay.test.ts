import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { test } from 'node:test';
import { paymentsGate, paymentsReadiness, readiness } from '../lib/server/env';
import { mapWebhookEvent, parseWebhook, planMatchesContract, verifySubscriptionCheckoutSignature, verifyWebhookSignature, type RazorpayPlan } from '../lib/billing/razorpay';

const withEnv = <T>(vars: Record<string, string | undefined>, work: () => T) => {
  const before = { ...process.env };
  for (const [k, v] of Object.entries(vars)) if (v === undefined) delete process.env[k]; else process.env[k] = v;
  try { return work(); } finally { process.env = before; }
};

const KEY_SECRET = 's' + 'uper-secret-value-for-signing-only-0000';
const WEBHOOK_SECRET = 'w' + 'ebhook-secret-for-hmac-only-000000000';
const hmac = (value: string, secret: string) => createHmac('sha256', secret).update(value).digest('hex');

test('subscription checkout signatures use payment_id|server_subscription_id', () => {
  const signature = hmac('pay_ABC123|sub_SERVERSIDE', KEY_SECRET);
  assert.equal(verifySubscriptionCheckoutSignature('pay_ABC123', 'sub_SERVERSIDE', signature, KEY_SECRET), true);
  // The browser must not be able to swap the subscription id it was given.
  assert.equal(verifySubscriptionCheckoutSignature('pay_ABC123', 'sub_ATTACKER', signature, KEY_SECRET), false);
  assert.equal(verifySubscriptionCheckoutSignature('pay_OTHER', 'sub_SERVERSIDE', signature, KEY_SECRET), false);
  assert.equal(verifySubscriptionCheckoutSignature('pay_ABC123', 'sub_SERVERSIDE', signature, 'wrong-secret-0000000000000000'), false);
  assert.equal(verifySubscriptionCheckoutSignature('pay_ABC123', 'sub_SERVERSIDE', signature.slice(0, 63), KEY_SECRET), false);
  assert.equal(verifySubscriptionCheckoutSignature('pay_ABC123', 'sub_SERVERSIDE', 'z'.repeat(64), KEY_SECRET), false);
  assert.equal(verifySubscriptionCheckoutSignature('', 'sub_SERVERSIDE', signature, KEY_SECRET), false);
});

test('webhook signatures are HMAC-SHA256 over the exact raw bytes', () => {
  const raw = Buffer.from('{"event":"subscription.charged","created_at":1773394958}');
  const signature = hmac(raw.toString(), WEBHOOK_SECRET);
  assert.equal(verifyWebhookSignature(raw, signature, WEBHOOK_SECRET), true);
  assert.equal(verifyWebhookSignature(Buffer.concat([raw, Buffer.from(' ')]), signature, WEBHOOK_SECRET), false, 'any byte change invalidates it');
  assert.equal(verifyWebhookSignature(raw, signature, 'other-secret-000000000000000000'), false);
  assert.equal(verifyWebhookSignature(raw, null, WEBHOOK_SECRET), false);
  assert.equal(verifyWebhookSignature(raw, signature, ''), false);
  assert.equal(verifyWebhookSignature(raw, signature.slice(0, 20), WEBHOOK_SECRET), false, 'truncated signatures are refused before compare');
});

const chargedBody = (overrides: { sub?: Record<string, unknown>; pay?: Record<string, unknown> } = {}) => Buffer.from(JSON.stringify({
  event: 'subscription.charged',
  created_at: 1773394958,
  payload: {
    subscription: { entity: { id: 'sub_ABC', plan_id: 'plan_MONTHLY499', status: 'active', current_end: 1776450600, ...overrides.sub } },
    payment: { entity: { id: 'pay_X', amount: 49900, amount_refunded: 0, currency: 'INR', status: 'captured', invoice_id: 'inv_1', ...overrides.pay } },
  },
}));

test('webhook parsing extracts identifiers only and never PII', () => {
  const event = parseWebhook(chargedBody(), 'evt_1');
  assert.ok(event);
  assert.equal(event.id, 'evt_1');
  assert.equal(event.type, 'subscription.charged');
  assert.equal(event.subscription?.planId, 'plan_MONTHLY499');
  assert.equal(event.payment?.invoiceId, 'inv_1');
  assert.equal(event.occurredAt.getTime(), 1773394958 * 1000);
  const serialized = JSON.stringify(event.detail);
  assert.ok(!/email|contact|card|customer/i.test(serialized), 'detail stays PII-free');
  assert.equal(parseWebhook(chargedBody(), null), null, 'event id comes from the header only');
  assert.equal(parseWebhook(Buffer.from('not json'), 'evt_2'), null);
  assert.equal(parseWebhook(Buffer.from('{"event":5}'), 'evt_3'), null);
});

test('only a captured 49 900 INR invoice payment maps to a granted period', () => {
  const base = parseWebhook(chargedBody(), 'evt_m')!;
  const mapped = mapWebhookEvent(base);
  assert.deepEqual(mapped, { disposition: 'apply', kind: 'payment_succeeded', providerSub: 'sub_ABC', planId: 'plan_MONTHLY499', amount: 49900, currency: 'INR', invoiceId: 'inv_1', periodEnd: new Date(1776450600 * 1000) });

  const wrongAmount = parseWebhook(chargedBody({ pay: { amount: 100 } }), 'evt_m2')!;
  assert.deepEqual(mapWebhookEvent(wrongAmount), { disposition: 'ignore', reason: 'charged_without_captured_payment' });

  const wrongCurrency = parseWebhook(chargedBody({ pay: { currency: 'USD' } }), 'evt_m3')!;
  assert.equal(mapWebhookEvent(wrongCurrency).disposition, 'ignore');

  const authOnly = parseWebhook(Buffer.from(JSON.stringify({
    event: 'subscription.authenticated', created_at: 1773394958,
    payload: { subscription: { entity: { id: 'sub_ABC', plan_id: 'plan_MONTHLY499', status: 'authenticated', current_end: null } } },
  })), 'evt_a')!;
  const authMapped = mapWebhookEvent(authOnly);
  // Mandate/authorisation alone: state recorded, no amount, no invoice, no entitlement.
  assert.deepEqual(authMapped, { disposition: 'apply', kind: 'subscription_authenticated', providerSub: 'sub_ABC', planId: 'plan_MONTHLY499', amount: null, currency: null, invoiceId: null, periodEnd: null });

  const lifecycle = (event: string, pay?: Record<string, unknown>) => mapWebhookEvent(parseWebhook(Buffer.from(JSON.stringify({
    event, created_at: 1773394958,
    payload: { subscription: { entity: { id: 'sub_ABC', plan_id: 'plan_MONTHLY499', status: 'active', current_end: 1776450600 } }, ...(pay ? { payment: { entity: pay } } : {}) },
  })), `evt_${event}`)!);
  assert.equal((lifecycle('subscription.cancelled') as { kind: string }).kind, 'subscription_cancelled');
  assert.equal((lifecycle('subscription.resumed') as { kind: string }).kind, 'subscription_resumed');
  assert.equal((lifecycle('subscription.completed') as { kind: string }).kind, 'subscription_ended');
  assert.equal((lifecycle('subscription.halted') as { kind: string }).kind, 'subscription_past_due');
  assert.deepEqual(lifecycle('subscription.updated'), { disposition: 'ignore', reason: 'no_state_change' });
  assert.deepEqual(lifecycle('subscription.activated'), { disposition: 'ignore', reason: 'activated_without_payment' });
  assert.deepEqual(lifecycle('payment.refunded'), { disposition: 'ignore', reason: 'refund_recorded_by_reconciliation' });
  assert.deepEqual(lifecycle('order.paid'), { disposition: 'ignore', reason: 'unsupported_event' });
  assert.equal((lifecycle('subscription.pending', { id: 'pay_F', amount: 49900, currency: 'INR', status: 'failed', invoice_id: 'inv_2' }) as { kind: string }).kind, 'payment_failed');
});

test('the plan must be the approved ₹499 monthly INR template', () => {
  const plan = (item: Partial<RazorpayPlan['item']>, period = 'monthly', interval = 1): RazorpayPlan =>
    ({ id: 'plan_X', period, interval, item: { amount: 49900, currency: 'INR', name: 'Premium', ...item } });
  assert.equal(planMatchesContract(plan({})), true);
  assert.equal(planMatchesContract(plan({ amount: 4990 })), false);
  assert.equal(planMatchesContract(plan({ currency: 'USD' })), false);
  assert.equal(planMatchesContract(plan({}, 'weekly')), false);
  assert.equal(planMatchesContract(plan({}, 'monthly', 3)), false);
});

test('the payment gate is fail-closed across mode, environment and approval', () => {
  const base = {
    SUPABASE_URL: 'https://example.supabase.co', SUPABASE_PUBLISHABLE_KEY: 'pk', SUPABASE_SERVICE_ROLE_KEY: 'sk',
    DATABASE_URL: 'postgresql://x', SITE_URL: 'https://example.test', APP_SECRET: 'a'.repeat(40),
    RAZORPAY_KEY_ID: 'rzp_test_a', RAZORPAY_KEY_SECRET: KEY_SECRET, RAZORPAY_WEBHOOK_SECRET: WEBHOOK_SECRET,
    RAZORPAY_PLAN_ID: 'plan_MONTHLY499',
  };
  const withoutKeys: Record<string, string> = {};
  for (const [k, v] of Object.entries(base)) if (!k.startsWith('RAZORPAY_')) withoutKeys[k] = v;
  withEnv({ ...withoutKeys, RAZORPAY_MODE: 'test', APP_ENV: 'development' }, () => {
    assert.equal(paymentsGate().open, false);
    assert.equal(paymentsGate().reason, 'not_configured');
    assert.equal(readiness().payments.credentials, false);
    assert.equal(readiness().payments.modeConsistent, true, 'each readiness state stays independent');
  });
  withEnv({ ...base, RAZORPAY_MODE: undefined, RAZORPAY_APPROVAL_REF: undefined, APP_ENV: 'development' }, () => {
    assert.equal(paymentsGate().open, false, 'keys without a mode are still closed');
    assert.equal(paymentsGate().reason, 'not_configured');
  });
  withEnv({ ...base, RAZORPAY_MODE: 'test', RAZORPAY_APPROVAL_REF: undefined, APP_ENV: 'development' }, () => {
    assert.deepEqual(paymentsGate(), { open: true, mode: 'test', reason: 'ok' });
    assert.equal(paymentsReadiness().modeConsistent, true);
    assert.equal(paymentsReadiness().liveEnabled, false);
  });
  // Test keys must never run in production.
  withEnv({ ...base, RAZORPAY_MODE: 'test', APP_ENV: 'production' }, () => {
    assert.equal(paymentsGate().open, false);
    assert.equal(paymentsGate().reason, 'mode_mismatch');
  });
  // Live needs production AND a recorded written approval.
  withEnv({ ...base, RAZORPAY_MODE: 'live', RAZORPAY_APPROVAL_REF: undefined, APP_ENV: 'production' }, () => {
    assert.equal(paymentsGate().open, false);
    assert.equal(paymentsGate().reason, 'approval_missing');
  });
  withEnv({ ...base, RAZORPAY_MODE: 'live', RAZORPAY_APPROVAL_REF: '2026-12-22 razorpay ticket 12345', APP_ENV: 'production' }, () => {
    assert.deepEqual(paymentsGate(), { open: true, mode: 'live', reason: 'ok' });
    assert.equal(paymentsReadiness().liveEnabled, true);
  });
  withEnv({ ...base, RAZORPAY_MODE: 'live', RAZORPAY_APPROVAL_REF: 'ref', APP_ENV: 'staging' }, () => {
    assert.equal(paymentsGate().open, false);
    assert.equal(paymentsGate().reason, 'mode_mismatch');
  });
});

test('readiness never serialises secret values', () => {
  withEnv({
    SUPABASE_URL: 'https://example.supabase.co', SUPABASE_PUBLISHABLE_KEY: 'pk', SUPABASE_SERVICE_ROLE_KEY: 'sk',
    DATABASE_URL: 'postgresql://x', SITE_URL: 'https://example.test', APP_SECRET: 'a'.repeat(40),
    RAZORPAY_KEY_ID: 'rzp_test_a', RAZORPAY_KEY_SECRET: KEY_SECRET, RAZORPAY_WEBHOOK_SECRET: WEBHOOK_SECRET,
    RAZORPAY_PLAN_ID: 'plan_MONTHLY499', RAZORPAY_MODE: 'test', RAZORPAY_APPROVAL_REF: 'ref-1', APP_ENV: 'development',
  }, () => {
    const serialised = JSON.stringify(readiness());
    assert.ok(!serialised.includes(KEY_SECRET));
    assert.ok(!serialised.includes(WEBHOOK_SECRET));
    assert.ok(!serialised.includes('plan_MONTHLY499'), 'identifiers stay out of the readiness snapshot');
    assert.ok(serialised.includes('"credentials":true'));
  });
});
