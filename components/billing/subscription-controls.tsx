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
    script.onload = () => (window.Razorpay ? resolve(window.Razorpay) : reject(new Error('checkout_unavailable')));
    script.onerror = () => reject(new Error('checkout_unavailable'));
    document.head.appendChild(script);
  });
}

/**
 * Opens Razorpay Subscription Checkout. The browser only ever holds the key id and the
 * provider subscription id created by the server; success here still requires server verification.
 */
export function CheckoutButton({ nonce, keyId, resume }: CheckoutProps) {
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
        setStatus({ kind: 'error', message: data.message ?? 'Premium checkout could not be started. Nothing was charged.' });
        return;
      }
      await openWith(data.keyId, data.providerSubscriptionId);
    } catch {
      setStatus({ kind: 'error', message: 'Premium checkout could not be started. Nothing was charged.' });
    }
  };

  const openWith = async (keyId: string, subscriptionId: string) => {
    const Razorpay = await loadCheckout(nonce);
    const instance = new Razorpay({
      key: keyId,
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

  return <div>
    <button className="button button-lime" onClick={() => void open()} disabled={status.kind === 'busy'}>
      {status.kind === 'busy' ? 'Opening…' : 'Start Premium · ₹499/month'}
    </button>
    {status.message && <p role={status.kind === 'error' ? 'alert' : 'status'} className={status.kind === 'error' ? 'form-message form-message-error' : 'form-message form-message-ok'} style={{ marginTop: 12 }}>{status.message}</p>}
    <p className="muted" style={{ fontSize: 13, marginTop: 10 }}>Buyers pay sellers directly — ORINDLE never handles purchase payments. This subscription is only for your ORINDLE Premium plan.</p>
  </div>;
}

/** Cancels at the end of the paid period only; no refund is implied. */
export function CancelButton() {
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
      setStatus({ kind: 'error', message: 'The subscription could not be changed. Nothing was changed.' });
    }
  };
  return <div>
    <button className="button button-outline" onClick={() => void cancel()} disabled={status.kind === 'busy'}>
      {status.kind === 'busy' ? 'Cancelling…' : 'Cancel at period end'}
    </button>
    {status.message && <p role={status.kind === 'error' ? 'alert' : 'status'} className={status.kind === 'error' ? 'form-message form-message-error' : 'form-message form-message-ok'} style={{ marginTop: 12 }}>{status.message}</p>}
  </div>;
}
