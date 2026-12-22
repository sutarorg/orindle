import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { cache } from 'react';
import { ShieldCheck } from 'lucide-react';
import { getListing } from '@/lib/server/listings';
import { getViewer } from '@/lib/server/session';
import { isConfigured } from '@/lib/server/env';
import { asViewer } from '@/lib/server/db';
import { priceLabel } from '@/components/listing-card';
import { ActionForm, SubmitButton } from '@/components/action-form';
import { ContactReveal, ViewBeacon } from '@/components/listing-contact';
import { reportListing, sendEnquiry, setFavourite } from '@/app/actions/account';
import { withReturnPath } from '@/lib/auth';

type Props = { params: Promise<{ slug: string }> };
/** Only published listings are public; this route never renders drafts, even for their owner. */
const load = cache(async (slug: string) => {
  if (!isConfigured() || !/^[a-z0-9-]{1,80}$/.test(slug)) return null;
  const listing = await getListing('slug', slug, null);
  return listing?.status === 'published' ? listing : null;
});

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const l = await load((await params).slug);
  if (!l) return { title: 'Listing unavailable', robots: { index: false, follow: true } };
  return { title: l.title, description: l.description.slice(0, 160), alternates: { canonical: `/listing/${l.slug}` }, openGraph: { title: l.title, images: l.images[0] ? [`/media/${l.images[0].id}`] : [] } };
}

export default async function ListingPage({ params }: Props) {
  const { slug } = await params;
  const l = await load(slug);
  if (!l) notFound();
  const viewer = await getViewer();
  const owner = viewer?.id === l.owner_id;
  const saved = viewer ? (await asViewer(viewer, (q) => q('select 1 from public.favourites where listing_id = $1', [l.id]))).length > 0 : false;
  const signIn = withReturnPath('/login', `/listing/${l.slug}`);
  return <section className="page-body"><div className="container">
    <nav className="breadcrumbs dark" aria-label="Breadcrumb"><Link href="/">Home</Link><span>/</span><Link href={`/categories/${l.category_slug}`}>{l.category_name}</Link><span>/</span><span aria-current="page">{l.title}</span></nav>
    <div className="detail-layout">
      <div>
        {l.images.length > 0 && <ul className="detail-gallery">{l.images.map((i, n) => <li key={i.id}><img src={`/media/${i.id}`} alt={`${l.title}, photo ${n + 1}`} width={i.width} height={i.height} loading={n ? 'lazy' : 'eager'} /></li>)}</ul>}
        <div className="content-panel">
          <p className="detail-price">{priceLabel(l)}</p><h1>{l.title}</h1>
          <p className="muted">{[l.locality, l.city, l.state].filter(Boolean).join(', ')}{l.condition ? ` · ${l.condition === 'new' ? 'New' : 'Used'}` : ''}{l.published_at ? ` · Posted ${l.published_at.toLocaleDateString('en-IN', { dateStyle: 'medium', timeZone: 'Asia/Kolkata' })}` : ''}</p>
          <h2>Description</h2><p className="preserve-lines">{l.description}</p>
        </div>
      </div>
      <aside>
        <div className="content-panel">
          <h2>Seller</h2>
          {l.seller && <p><Link className="text-link" href={`/seller/${l.seller.username}`}>{l.seller.display_name || l.seller.username}</Link><br /><span className="muted">Member since {l.seller.created_at.getFullYear()}</span></p>}
          {owner ? <p><Link className="button button-outline" href={`/my-listings/${l.id}/edit`}>Edit your listing</Link></p> : <ContactReveal listingId={l.id} />}
          <p className="trust-note"><ShieldCheck size={17} aria-hidden="true" /><span>You deal directly with the seller. ORINDLE does not take payment for items. <Link href="/safety-tips">Safety tips</Link></span></p>
          {!owner && (viewer ? <ActionForm action={setFavourite} hidden={{ listing: l.id, on: String(!saved) }} className="inline-actions"><SubmitButton className="button button-outline button-small">{saved ? 'Remove from favourites' : 'Save to favourites'}</SubmitButton></ActionForm> : <p><Link className="text-link" href={signIn}>Sign in to save</Link></p>)}
        </div>
        {!owner && <div className="content-panel">
          <h2>Send an enquiry</h2>
          {viewer?.verified ? <ActionForm action={sendEnquiry} hidden={{ listing: l.id }} resetOnSuccess>
            <div className="field"><label htmlFor="enq-message">Message</label><textarea id="enq-message" name="message" required minLength={10} maxLength={1000} /></div>
            <fieldset className="field"><legend>Reply to me by</legend><label className="check"><input type="radio" name="preference" value="email" defaultChecked /> Email ({viewer.email})</label><label className="check"><input type="radio" name="preference" value="phone" /> Phone</label></fieldset>
            <div className="field"><label htmlFor="enq-phone">Mobile number (for phone replies)</label><input id="enq-phone" name="phone" type="tel" autoComplete="tel" /></div>
            <p className="muted small">The seller will see your name, message and the contact you choose.</p>
            <SubmitButton>Send enquiry</SubmitButton>
          </ActionForm> : <p><Link className="button button-outline" href={viewer ? '/verify-email' : signIn}>{viewer ? 'Verify your email to enquire' : 'Sign in to enquire'}</Link></p>}
        </div>}
        {!owner && viewer?.verified && <details className="content-panel"><summary>Report this listing</summary>
          <ActionForm action={reportListing} hidden={{ listing: l.id }}>
            <div className="field"><label htmlFor="rep-reason">Reason</label><select id="rep-reason" name="reason"><option value="fraud">Suspected fraud</option><option value="prohibited">Prohibited item</option><option value="duplicate">Duplicate</option><option value="wrong_category">Wrong category</option><option value="offensive">Offensive</option><option value="ip">Intellectual property</option><option value="other">Other</option></select></div>
            <div className="field"><label htmlFor="rep-details">Details (optional)</label><textarea id="rep-details" name="details" maxLength={1000} /></div>
            <SubmitButton className="button button-outline">Send report</SubmitButton>
          </ActionForm></details>}
      </aside>
    </div>
    {!owner && <ViewBeacon listingId={l.id} />}
  </div></section>;
}
