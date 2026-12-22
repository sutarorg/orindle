import type { Metadata } from 'next';
import Link from 'next/link';
import { AccountShell, Empty } from '@/components/page-shell';
import { ActionForm, SubmitButton } from '@/components/action-form';
import { setFavourite } from '@/app/actions/account';
import { requireViewer } from '@/lib/server/session';
import { asViewer } from '@/lib/server/db';

export const metadata: Metadata = { title: 'Favourites', robots: { index: false, follow: false } };
export default async function FavouritesPage() {
  const viewer = await requireViewer('/favourites');
  const items = await asViewer(viewer, (q) => q<{ listing_id: string; title: string; slug: string; available: boolean }>('select * from public.my_favourites()'));
  return <AccountShell current="/favourites" title="Favourites">
    {!items.length ? <Empty title="Nothing saved yet"><Link className="text-link" href="/search">Browse listings</Link></Empty> : <ul className="row-list">{items.map((i) => <li key={i.listing_id} className="content-panel row-item">
      <div className="row-main"><h2>{i.available ? <Link href={`/listing/${i.slug}`}>{i.title}</Link> : i.title}</h2>{!i.available && <p className="muted">This listing is no longer public.</p>}</div>
      <ActionForm action={setFavourite} hidden={{ listing: i.listing_id, on: 'false' }} className="inline-actions"><SubmitButton className="button button-outline button-small">Remove</SubmitButton></ActionForm>
    </li>)}</ul>}
  </AccountShell>;
}
