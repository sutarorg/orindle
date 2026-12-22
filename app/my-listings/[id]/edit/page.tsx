import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { PageShell } from '@/components/page-shell';
import { ListingForm } from '@/components/listing-form';
import { PhotoManager } from '@/components/photo-manager';
import { ActionForm, SubmitButton } from '@/components/action-form';
import { priceLabel } from '@/components/listing-card';
import { transitionListing } from '@/app/actions/account';
import { ACTIONS, label } from '@/lib/listing-actions';
import { requireViewer } from '@/lib/server/session';
import { activeCategories, getListing } from '@/lib/server/listings';
import { uuid } from '@/lib/validation';

export const metadata: Metadata = { title: 'Edit listing', robots: { index: false, follow: false } };

export default async function EditListingPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ created?: string }> }) {
  const { id } = await params;
  const viewer = await requireViewer(`/my-listings/${encodeURIComponent(id)}/edit`);
  const l = uuid.safeParse(id).success ? await getListing('id', id, viewer) : null;
  if (!l || l.owner_id !== viewer.id || ['removed', 'sold', 'archived'].includes(l.status)) notFound();
  const price = l.price_paise === null ? '' : (Number(l.price_paise) / 100).toString();
  return <PageShell narrow eyebrow="Your listing" title={l.title || 'Untitled draft'} description={<>Status: <strong>{label(l.status)}</strong>. Changing the title, description, category, condition, location or photos sends a live listing back to review.</>}>
    {(await searchParams).created && <p className="notice" role="status">Draft saved. Now add photos, check the preview and submit.</p>}
    {l.status_reason && <p className="notice">Reviewer note: {l.status_reason}</p>}
    <PhotoManager listingId={l.id} images={l.images} />
    <ListingForm key={l.version} categories={await activeCategories()} initial={{ id: l.id, version: l.version, category: l.category_slug, title: l.title, description: l.description, price_type: l.price_type, price, condition: l.condition ?? '', state: l.state ?? '', city: l.city ?? '', locality: l.locality ?? '', pin_code: l.pin_code ?? '' }} />
    <section className="content-panel" aria-labelledby="preview-title">
      <h2 id="preview-title">Preview (saved version)</h2>
      <p className="detail-price">{priceLabel(l)}</p><h3>{l.title || 'No title yet'}</h3>
      <p className="preserve-lines">{l.description || 'No description yet.'}</p>
      <p className="muted">{[l.locality, l.city, l.state].filter(Boolean).join(', ')}</p>
      <ActionForm action={transitionListing} hidden={{ id: l.id }} className="inline-actions">
        {(ACTIONS[l.status] ?? []).map(([action, text]) => <SubmitButton key={action} name="action" value={action} className={`button button-small ${action === 'submit' ? 'button-lime' : 'button-outline'}`}>{text}</SubmitButton>)}
      </ActionForm>
      <p><Link className="text-link" href="/my-listings">Back to my listings</Link></p>
    </section>
  </PageShell>;
}
