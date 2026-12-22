import type { Metadata } from 'next';
import { AccountShell, Empty } from '@/components/page-shell';
import { ActionForm, SubmitButton } from '@/components/action-form';
import { updateEnquiry } from '@/app/actions/account';
import { requireViewer } from '@/lib/server/session';
import { asViewer } from '@/lib/server/db';

export const metadata: Metadata = { title: 'Enquiries', robots: { index: false, follow: false } };
type Row = { id: string; listing_title: string; seller_id: string; message: string; reply_preference: string; reply_contact: string; status: string; created_at: Date };

export default async function EnquiriesPage() {
  const viewer = await requireViewer('/enquiries');
  const rows = await asViewer(viewer, (q) => q<Row>('select * from public.enquiries order by created_at desc limit 200'));
  const list = (title: string, items: Row[], incoming: boolean) => <section><h2>{title}</h2>
    {!items.length ? <Empty title={incoming ? 'No enquiries received' : 'You have not sent any enquiries'} /> : <ul className="row-list">{items.map((e) => <li key={e.id} className="content-panel">
      <h3>{e.listing_title}</h3>
      <p><span className="status-chip">{e.status}</span> <span className="muted">{e.created_at.toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short' })}</span></p>
      <p className="preserve-lines">{e.message}</p>
      {incoming && <><p>Reply by {e.reply_preference}: <a className="text-link" href={e.reply_preference === 'email' ? `mailto:${e.reply_contact}` : `tel:${e.reply_contact}`}>{e.reply_contact}</a></p>
        <ActionForm action={updateEnquiry} hidden={{ id: e.id }} className="inline-actions">{['read', 'replied', 'closed'].filter((s) => s !== e.status).map((s) => <SubmitButton key={s} name="status" value={s} className="button button-outline button-small">Mark {s}</SubmitButton>)}</ActionForm></>}
    </li>)}</ul>}
  </section>;
  return <AccountShell current="/enquiries" title="Enquiries">{list('Received', rows.filter((r) => r.seller_id === viewer.id), true)}{list('Sent', rows.filter((r) => r.seller_id !== viewer.id), false)}</AccountShell>;
}
