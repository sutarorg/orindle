import Link from 'next/link';
import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Page not found', robots: { index: false, follow: false } };

export default function NotFound() {
  return <>
    <section className="page-intro">
      <div className="container page-heading">
        <span className="eyebrow">404 · Page not found</span>
        <h1>We couldn’t find that page</h1>
        <p>The address may have changed, or the page may not exist.</p>
      </div>
    </section>
    <section className="page-body">
      <div className="container">
        <div className="content-panel state-panel">
          <h2>Pick up where you left off</h2>
          <p className="muted">Try the homepage, search, or browse the available categories.</p>
          <div className="page-heading-actions">
            <Link className="button button-lime" href="/">Go to homepage</Link>
            <Link className="button button-outline" href="/search">Search listings</Link>
            <Link className="button button-outline" href="/categories">Browse categories</Link>
          </div>
        </div>
      </div>
    </section>
  </>;
}
