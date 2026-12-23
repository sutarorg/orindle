import type { Metadata } from 'next';
import Link from 'next/link';
import { helpTopics } from '@/lib/content';

export const metadata: Metadata = {
  title: 'Help Centre & FAQs',
  description: 'Get answers about ORINDLE accounts, posting classified ads, listing photos, seller enquiries, Free and Premium plans, and marketplace safety.',
  keywords: ['ORINDLE help centre', 'classifieds marketplace help', 'how to post an ad', 'seller enquiry help', 'ORINDLE account support'],
  alternates: { canonical: '/help' },
};

export default function HelpPage() {
  return <>
    <section className="page-intro">
      <div className="container page-heading">
        <span className="eyebrow">Help</span>
        <h1>How can we help?</h1>
        <p>Clear answers about ORINDLE plans and the marketplace.</p>
      </div>
    </section>
    <section className="page-body">
      <div className="container" style={{ maxWidth: 900 }}>
        <div className="faq-list">
          {helpTopics.map((topic) => <details key={topic.q}>
            <summary>{topic.q}</summary>
            <p>{topic.a}</p>
          </details>)}
        </div>
        <div className="notice" style={{ marginTop: 22 }}>
          <p>For another question, <Link href="/contact"><strong>visit the contact page</strong></Link>.</p>
        </div>
      </div>
    </section>
  </>;
}
