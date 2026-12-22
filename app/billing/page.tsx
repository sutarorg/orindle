import type { Metadata } from 'next';
import { AccountShell, Empty } from '@/components/page-shell';
import { requireViewer } from '@/lib/server/session';
import { asViewer } from '@/lib/server/db';
import { formatINR } from '@/lib/billing/money';

export const metadata: Metadata = { title: 'Billing', robots: { index: false, follow: false } };
export default async function BillingPage() {
  const viewer = await requireViewer('/billing');
  const rows = await asViewer(viewer, (q) => q<{ id: string; kind: string; amount_paise: string; occurred_at: Date; provider: string }>('select * from public.payment_ledger where user_id = $1 order by occurred_at desc', [viewer.id]));
  return <AccountShell current="/billing" title="Billing" description="Only provider-verified transactions appear here. This is a transaction history, not a tax invoice.">
    {!rows.length ? <Empty title="No transactions recorded" /> : <div className="table-scroll"><table className="compare-table"><thead><tr><th scope="col">Date</th><th scope="col">Type</th><th scope="col">Amount</th><th scope="col">Provider</th></tr></thead><tbody>{rows.map((r) => <tr key={r.id}><td>{r.occurred_at.toLocaleDateString('en-IN')}</td><td>{r.kind.replaceAll('_', ' ')}</td><td>{formatINR({ amountMinor: BigInt(r.amount_paise), currency: 'INR' })}</td><td>{r.provider}</td></tr>)}</tbody></table></div>}
  </AccountShell>;
}
