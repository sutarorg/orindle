import type { Metadata } from 'next';
import Link from 'next/link';
import { Bookmark } from 'lucide-react';

export const metadata: Metadata = { title: 'Saved listings', robots: { index: false, follow: false } };

export default function SavedPage() {
  return <>
    <section className="page-intro">
      <div className="container page-heading">
        <span className="eyebrow">Your shortlist</span>
        <h1>Saved listings</h1>
        <p>Keep items together for a later look once sign-in and saved-item storage are connected.</p>
      </div>
    </section>
    <section className="page-body">
      <div className="container">
        <div className="content-panel state-panel">
          <span className="empty-icon"><Bookmark size={22}/></span>
          <h2>Saved items aren’t available yet</h2>
          <p className="muted">Sign-in and saved-listing storage are not connected, so no saved items can be shown.</p>
          <button className="button button-outline" disabled title="Authentication is scheduled for a later stage">Sign in to view saved items</button>
          <Link className="text-link" href="/search">Browse search</Link>
        </div>
      </div>
    </section>
  </>;
}
