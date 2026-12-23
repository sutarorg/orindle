import type { Metadata } from 'next';
import Link from 'next/link';
import { guides } from '@/lib/guides';

export const metadata: Metadata = {
  title: 'Buying & Selling Guides',
  description: 'Read practical ORINDLE guides for buying safely, creating trustworthy classified ads, arranging local handoffs and recognising common marketplace scams.',
  keywords: ['local marketplace buying and selling guides', 'safe local seller buying guide', 'create a classified ad', 'safe in-person marketplace exchange', 'online marketplace scam awareness'],
  alternates: { canonical: '/guides' },
};

export default function GuidesPage() {
  return <>
    <section className="page-intro">
      <div className="container page-heading">
        <span className="eyebrow">Learn</span>
        <h1>Marketplace guides</h1>
        <p>Practical checklists for local buyers and sellers. Make your own checks and arrange every transaction directly.</p>
      </div>
    </section>
    <section className="page-body">
      <div className="container">
        <div className="article-list guide-list">
          {guides.map((guide) => <article className="article-item guide-card" key={guide.slug}>
            <h2><Link href={`/guides/${guide.slug}`}>{guide.title}</Link></h2>
            <p>{guide.summary}</p>
            <Link className="text-link" href={`/guides/${guide.slug}`}>Read guide <span aria-hidden="true">→</span></Link>
          </article>)}
        </div>
        <p className="muted guide-disclaimer">ORINDLE does not inspect goods, verify every user or guarantee buyer–seller transactions. Follow applicable law and make your own safety checks.</p>
      </div>
    </section>
  </>;
}
