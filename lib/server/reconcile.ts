import 'server-only';
import { fetchPayment, fetchSubscription, listInvoices } from '@/lib/billing/razorpay';
import { asService } from './db';
import { env, paymentsGate } from './env';
import { logError } from './log';

type Claimed = { id: string; user_id: string; provider_subscription_id: string; mode: string; provider_plan_id: string | null };

const APPLY = `select private.apply_payment_event($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) as r`;

/**
 * Scheduled reconciliation: repairs missed webhooks against Razorpay's server-side truth.
 * Rate-limited by claim age (5 per 15 minutes), never trusts user input, and the invoice
 * uniqueness in the ledger makes replay impossible even if a webhook also arrives.
 */
export async function runReconciliation(): Promise<{ checked: number; applied: number; synced: number } | null> {
  const gate = paymentsGate();
  if (!gate.open || !gate.mode) return null;
  const [lease] = await asService((q) => q<{ ok: boolean }>("select private.begin_run('razorpay_recon') as ok"));
  if (!lease?.ok) return null;
  const detail = { checked: 0, applied: 0, synced: 0 };
  try {
    const rows = await asService((q) => q<Claimed>('select * from private.claim_payment_recon(5)'));
    detail.checked = rows.length;
    for (const row of rows) {
      try {
        const sub = await fetchSubscription(row.provider_subscription_id);
        if (sub.plan_id !== env().razorpay.planId) continue; // never act on a foreign plan
        const { items } = await listInvoices(row.provider_subscription_id);
        for (const invoice of items) {
          if (invoice.status !== 'paid' || !invoice.payment_id) continue;
          const planId = env().razorpay.planId!;
          const [paid] = await asService((q) => q<{ r: string }>(APPLY, [
            'razorpay', `rzp_recon:${invoice.id}`, row.provider_subscription_id, row.user_id,
            'payment_succeeded', invoice.amount, invoice.currency, new Date(),
            invoice.period?.end ? new Date(invoice.period.end * 1000) : new Date(), invoice.id, planId,
          ]));
          if (['processed', 'duplicate', 'stale'].includes(paid!.r)) detail.applied += 1;

          // Refunds: the payment entity carries a cumulative total; apply only the missing delta.
          const [recorded] = await asService((q) => q<{ n: string }>('select private.invoice_refunded($1) as n', [invoice.id]));
          if (Number(recorded!.n) < invoice.amount) {
            const payment = await fetchPayment(invoice.payment_id);
            const delta = payment.amount_refunded - Number(recorded!.n);
            if (delta > 0) {
              await asService((q) => q<{ r: string }>(APPLY, [
                'razorpay', `rzp_recon_refund:${invoice.id}:${payment.amount_refunded}`, row.provider_subscription_id, row.user_id,
                'refund_succeeded', delta, 'INR', new Date(), null, invoice.id, planId,
              ]));
              detail.applied += 1;
            }
          }
        }
        await asService((q) => q('select private.sync_razorpay_state($1,$2,$3,$4,$5) as r', [
          row.provider_subscription_id, gate.mode, sub.status,
          sub.current_end ? new Date(sub.current_end * 1000) : null, new Date(),
        ]));
        detail.synced += 1;
      } catch (error) {
        logError('razorpay-recon', error);
      }
    }
    await asService((q) => q("select private.finish_run('razorpay_recon', $1)", [JSON.stringify(detail)]));
    return detail;
  } catch (error) {
    logError('razorpay-recon', error);
    return null; // the lease expires; the next scheduled run retries
  }
}
