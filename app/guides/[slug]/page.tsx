import type { Metadata } from 'next';
import Link from 'next/link';

type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return { title: `Guide ${slug}`, robots: { index: false, follow: true } };
}

export default async function GuidePage({ params }: Props) {
  const { slug } = await params;
  return <>
    <section className="page-intro">
      <div className="container page-heading">
        <nav className="breadcrumbs" aria-label="Breadcrumb"><Link href="/">Home</Link><span>/</span><Link href="/guides">Guides</Link><span>/</span><span>Article</span></nav>
        <span className="eyebrow">Guide unavailable</span>
        <h1>This guide isn’t published</h1>
        <p>We couldn’t find a published guide for “{slug}”. ORINDLE does not display placeholder articles.</p>
      </div>
    </section>
    <section className="page-body">
      <div className="container">
        <article className="content-panel state-panel">
          <h2>No article content is available</h2>
          <p className="muted">Only reviewed, published guides appear here.</p>
          <div className="page-heading-actions">
            <Link className="button button-lime" href="/guides">Back to guides</Link>
            <Link className="button button-outline" href="/safety-tips">Read safety tips</Link>
          </div>
        </article>
      </div>
    </section>
  </>;
}
