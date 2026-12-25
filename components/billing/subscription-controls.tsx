'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

type CheckoutProps = {
  /** CSP nonce for the per-request script tag (middleware sets x-nonce). */
  nonce?: string;
  /** Server-created Checkout key identifier (non-secret). */
  keyId: string;
  /** Resume state: the stored idempotency key and, once created, the provider subscription id. */
  resume?: { idempotencyKey: string; providerSubscriptionId: string | null };
  /** Optional button label override (preserves default for existing callers). */
  buttonLabel?: string;
  /** Optional CSS class override. */
  buttonClassName?: string;
  /** Whether to render the inline direct-deal reminder under the button. */
  showDirectDealNote?: boolean;
};

type Status = { kind: 'idle' | 'busy' | 'info' | 'error'; message: string };

declare global {
  interface Window { Razorpay?: new (options: Record<string, unknown>) => { open: () => void } }
}

function loadCheckout(nonce?: string): Promise<NonNullable<Window['Razorpay']>> {
  if (window.Razorpay) return Promise.resolve(window.Razorpay);
  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    if (nonce) script.setAttribute('nonce', nonce);
    script.onload = () => (window.Razorpay ? resolve(window.Razorpay) : reject(new Error('ORD:checkout_script')));
    script.onerror = () => reject(new Error('ORD:checkout_script'));
    document.head.appendChild(script);
  });
}

/**
 * Opens Razorpay Subscription Checkout. The browser only ever holds the key id and the
 * provider subscription id created by the server; success here still requires server verification.
 */
export function CheckoutButton({
  nonce,
  keyId,
  resume,
  buttonLabel = 'Subscribe to Premium · ₹499/month',
  buttonClassName = 'acct-btn acct-btn-primary',
  showDirectDealNote = false,
}: CheckoutProps) {
  const router = useRouter();
  const [status, setStatus] = useState<Status>({ kind: 'idle', message: '' });

  const verify = async (paymentId: string, signature: string) => {
    setStatus({ kind: 'info', message: 'Checking your payment with the server…' });
    try {
      const response = await fetch('/api/billing/verify', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ paymentId, signature }),
      });
      const data = (await response.json()) as { message?: string; state?: string };
      setStatus({ kind: response.ok ? 'info' : 'error', message: data.message ?? 'Your payment could not be confirmed yet. It is confirmed automatically once verified.' });
      router.refresh();
    } catch {
      setStatus({ kind: 'error', message: 'Your payment could not be confirmed yet. It is confirmed automatically once verified.' });
      router.refresh();
    }
  };

  const open = async () => {
    setStatus({ kind: 'busy', message: '' });
    try {
      if (resume?.providerSubscriptionId) {
        await openWith(keyId, resume.providerSubscriptionId);
        return;
      }
      const response = await fetch('/api/billing/checkout', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ attemptKey: resume?.idempotencyKey ?? crypto.randomUUID() }),
      });
      const data = (await response.json()) as { keyId?: string; providerSubscriptionId?: string; message?: string };
      if (!response.ok || !data.keyId || !data.providerSubscriptionId) {
        setStatus({
          kind: 'error',
          message: data.message ?? `Premium checkout could not be started (HTTP ${response.status}). Nothing was charged.`,
        });
        return;
      }
      await openWith(data.keyId, data.providerSubscriptionId);
    } catch (error) {
      const code = error instanceof Error && error.message.startsWith('ORD:') ? ` (${error.message})` : '';
      setStatus({
        kind: 'error',
        message: `Premium checkout could not be started${code}. Nothing was charged.`,
      });
    }
  };

  const openWith = async (checkoutKeyId: string, subscriptionId: string) => {
    const Razorpay = await loadCheckout(nonce);
    const instance = new Razorpay({
      key: checkoutKeyId,
      subscription_id: subscriptionId,
      name: 'ORINDLE',
      description: 'Premium · ₹499/month',
      theme: { color: '#063b2d' },
      handler: (response: { razorpay_payment_id?: string; razorpay_signature?: string }) => {
        if (response.razorpay_payment_id && response.razorpay_signature) void verify(response.razorpay_payment_id, response.razorpay_signature);
      },
      modal: { ondismiss: () => setStatus((current) => (current.kind === 'busy' ? { kind: 'idle', message: '' } : current)) },
    });
    instance.open();
    setStatus({ kind: 'info', message: 'Complete the payment in the secure window. You can close it without being charged.' });
  };

  return (
    <div style={{ display: 'grid', gap: 10 }}>
      <button
        type="button"
        className={buttonClassName}
        onClick={() => void open()}
        disabled={status.kind === 'busy'}
        aria-busy={status.kind === 'busy'}
      >
        {status.kind === 'busy' ? 'Opening secure checkout…' : buttonLabel}
      </button>
      {status.message && (
        <p
          role={status.kind === 'error' ? 'alert' : 'status'}
          className={`acct-alert ${status.kind === 'error' ? 'acct-alert-danger' : 'acct-alert-info'}`}
          style={{ margin: 0 }}
        >
          {status.message}
        </p>
      )}
      {showDirectDealNote && (
        <p className="acct-card-desc" style={{ margin: 0 }}>
          Buyers pay sellers directly — ORINDLE never handles purchase payments. This subscription is only for your ORINDLE Premium plan.
        </p>
      )}
    </div>
  );
}

/** Cancels at the end of the paid period only; no refund is implied. */
export function CancelButton({ buttonClassName = 'acct-btn acct-btn-outline' }: { buttonClassName?: string } = {}) {
  const router = useRouter();
  const [status, setStatus] = useState<Status>({ kind: 'idle', message: '' });
  const cancel = async () => {
    setStatus({ kind: 'busy', message: '' });
    try {
      const response = await fetch('/api/billing/cancel', { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}' });
      const data = (await response.json()) as { message?: string };
      setStatus({ kind: response.ok ? 'info' : 'error', message: data.message ?? 'The subscription could not be changed. Nothing was changed.' });
      router.refresh();
    } catch {
      setStatus({ kind: 'error', message: 'The subscription could not be changed due to a connection problem. Nothing was changed.' });
    }
  };
  return (
    <div style={{ display: 'grid', gap: 10 }}>
      <button type="button" className={buttonClassName} onClick={() => void cancel()} disabled={status.kind === 'busy'} aria-busy={status.kind === 'busy'}>
        {status.kind === 'busy' ? 'Updating…' : 'Cancel at period end'}
      </button>
      {status.message && (
        <p
          role={status.kind === 'error' ? 'alert' : 'status'}
          className={`acct-alert ${status.kind === 'error' ? 'acct-alert-danger' : 'acct-alert-info'}`}
          style={{ margin: 0 }}
        >
          {status.message}
        </p>
      )}
    </div>
  );
}
