import type { Metadata } from 'next';
import Link from 'next/link';
import { guides } from '@/lib/guides';

export const metadata: Metadata = {
  title: 'Marketplace guides',
  description: 'Practical guidance for buying and selling locally on ORINDLE.',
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
