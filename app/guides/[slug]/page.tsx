import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { guides } from '@/lib/guides';

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return guides.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const guide = guides.find((item) => item.slug === slug);
  if (!guide) return { title: 'Guide not found' };
  return {
    title: guide.title,
    description: guide.summary,
    alternates: { canonical: `/guides/${guide.slug}` },
  };
}

export default async function GuidePage({ params }: Props) {
  const { slug } = await params;
  const guide = guides.find((item) => item.slug === slug);
  if (!guide) notFound();

  return <>
    <section className="page-intro">
      <div className="container page-heading">
        <nav className="breadcrumbs" aria-label="Breadcrumb"><Link href="/">Home</Link><span>/</span><Link href="/guides">Guides</Link><span>/</span><span>{guide.title}</span></nav>
        <span className="eyebrow">Marketplace guide</span>
        <h1>{guide.title}</h1>
        <p>{guide.summary}</p>
      </div>
    </section>
    <section className="page-body">
      <div className="container">
        <article className="content-panel prose guide-article">
          {guide.sections.map((section) => <section key={section.heading}>
            <h2>{section.heading}</h2>
            {section.paragraphs.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
            {section.bullets && <ul>{section.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}</ul>}
          </section>)}
          <p><Link href="/safety-tips">Read our safety tips</Link> · <Link href="/prohibited-items">Prohibited Items</Link> · <Link href="/guides">All guides</Link></p>
        </article>
      </div>
    </section>
  </>;
}
