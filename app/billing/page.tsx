import type { Metadata } from 'next';
import { AccountShell, Empty } from '@/components/page-shell';
import { requireViewer } from '@/lib/server/session';
import { asViewer } from '@/lib/server/db';
import { formatINR } from '@/lib/billing/money';

export const metadata: Metadata = { title: 'Billing', robots: { index: false, follow: false } };

type LedgerRow = {
  id: string; kind: string; amount_paise: string; occurred_at: Date; provider: string;
  invoice_id: string | null; period_end: Date | null;
};

export default async function BillingPage() {
  const viewer = await requireViewer('/billing');
  const rows = await asViewer(viewer, (q) => q<LedgerRow>(
    'select * from public.payment_ledger where user_id = $1 order by occurred_at desc', [viewer.id]));
  return <AccountShell current="/billing" title="Billing" description="Only provider-verified transactions appear here. This is a transaction history, not a tax invoice.">
    {!rows.length ? <Empty title="No transactions recorded" /> : <div className="table-scroll"><table className="compare-table responsive-table"><thead><tr><th scope="col">Date</th><th scope="col">Type</th><th scope="col">Amount</th><th scope="col">Billing period ends</th><th scope="col">Provider reference</th></tr></thead><tbody>{rows.map((r) => <tr key={r.id}>
      <td data-label="Date">{r.occurred_at.toLocaleDateString('en-IN')}</td>
      <td data-label="Type">{r.kind.replaceAll('_', ' ')}</td>
      <td data-label="Amount">{formatINR({ amountMinor: BigInt(r.amount_paise), currency: 'INR' })}</td>
      <td data-label="Billing period ends">{r.period_end ? r.period_end.toLocaleDateString('en-IN') : '—'}</td>
      <td data-label="Provider reference" style={{ overflowWrap: 'anywhere' }}>{r.invoice_id ?? r.provider}</td>
    </tr>)}</tbody></table></div>}
  </AccountShell>;
}
