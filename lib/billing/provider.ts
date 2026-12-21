/** Provider-independent billing boundary. No adapter is enabled by default. */
import type { Money } from './money';

export type BillingOperationUnavailableReason =
  | 'provider_not_configured'
  | 'provider_eligibility_unconfirmed'
  | 'account_not_approved';

export type BillingResult<T> =
  | { status: 'ready'; value: T }
  | { status: 'unavailable'; reason: BillingOperationUnavailableReason };

export interface CheckoutRequest {
  /** Stable, server-created identifier; never a client-controlled amount or owner. */
  internalSubscriptionId: string;
  accountId: string;
  amount: Money;
  idempotencyKey: string;
  returnUrl: string;
}

export interface CheckoutSession {
  provider: string;
  providerSessionId: string;
  redirectUrl: string;
  expiresAt: string | null;
}

export interface VerifiedPaymentEvent {
  provider: string;
  providerEventId: string;
  internalSubscriptionId: string;
  accountId: string;
  amount: Money;
  occurredAt: string;
  kind: 'payment_succeeded' | 'payment_failed' | 'subscription_cancelled' | 'refund_succeeded';
}

/**
 * Payment driver contract. Any implementation must verify signed provider events,
 * bind amount/currency/account to a server-created order, and be idempotent.
 * A checkout redirect is never evidence of payment or Premium activation.
 */
export interface PaymentProvider {
  readonly name: string;
  createCheckout(request: CheckoutRequest): Promise<BillingResult<CheckoutSession>>;
  verifyWebhook(rawBody: Uint8Array, headers: Headers): Promise<BillingResult<VerifiedPaymentEvent>>;
}

/** Fail-closed placeholder returned until written eligibility and credentials exist. */
export const billingUnavailable = (
  reason: BillingOperationUnavailableReason = 'provider_not_configured',
): BillingResult<never> => ({ status: 'unavailable', reason });
