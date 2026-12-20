import type { Metadata } from 'next';
import Link from 'next/link';
import { ShieldCheck } from 'lucide-react';

type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return { title: `Listing ${slug}`, robots: { index: false, follow: true } };
}

export default function ListingPage() {
  return <>
    <section className="page-intro">
      <div className="container page-heading">
        <nav className="breadcrumbs" aria-label="Breadcrumb"><Link href="/">Home</Link><span>/</span><Link href="/search">Search</Link><span>/</span><span>Listing</span></nav>
        <span className="eyebrow">Listing unavailable</span>
        <h1>This listing isn’t available</h1>
        <p>We couldn’t find an active listing at this address. It may have been removed, expired or the link may be incorrect.</p>
      </div>
    </section>
    <section className="page-body">
      <div className="container">
        <div className="content-panel state-panel">
          <span className="empty-icon"><ShieldCheck size={22}/></span>
          <h2>Try another search</h2>
          <p className="muted">Only active listings from a connected marketplace source can appear here. No sample listing details are shown.</p>
          <div className="page-heading-actions">
            <Link className="button button-lime" href="/search">Search listings</Link>
            <Link className="button button-outline" href="/safety-tips">Safety tips</Link>
          </div>
        </div>
      </div>
    </section>
  </>;
}
