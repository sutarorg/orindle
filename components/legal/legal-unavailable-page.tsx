import Link from 'next/link';

export interface LegalDocumentPage {
  route: string;
  title: string;
  description: string;
}

const documents: LegalDocumentPage[] = [
  { route: '/terms', title: 'Terms of Service', description: 'The terms governing use of the ORINDLE marketplace.' },
  { route: '/privacy', title: 'Privacy Policy', description: 'Information about personal data and privacy choices.' },
  { route: '/cookies', title: 'Cookie Policy', description: 'Information about cookies and similar technologies.' },
  { route: '/refund-policy', title: 'Refund and Cancellation Policy', description: 'Information about Premium payments, cancellation and refunds.' },
  { route: '/prohibited-items', title: 'Prohibited Items', description: 'Items and activity that may not be listed on ORINDLE.' },
  { route: '/community-guidelines', title: 'Community Guidelines', description: 'Standards for respectful and truthful marketplace participation.' },
  { route: '/grievance', title: 'Grievance Redressal', description: 'Verified grievance contacts and process information.' },
];

export function LegalUnavailablePage({ document }: { document: LegalDocumentPage }) {
  return <>
    <section className="page-intro legal-intro">
      <div className="container page-heading">
        <span className="eyebrow">ORINDLE information</span>
        <h1>{document.title}</h1>
        <p>The approved text for this page is not available yet.</p>
      </div>
    </section>
    <section className="page-body legal-body">
      <div className="container legal-layout">
        <article className="legal-document" aria-labelledby="legal-status-heading">
          <div className="legal-status-panel">
            <span className="legal-status-mark" aria-hidden="true">i</span>
            <p className="legal-overline">INFORMATION UNAVAILABLE</p>
            <h2 id="legal-status-heading">This information is not available on this page</h2>
            <p>No policy text is displayed here. Do not infer terms, privacy practices, cookie use, refund eligibility, prohibited-item rules, grievance contacts or response timelines from this page.</p>
            <p>The complete legal information has not been supplied to this frontend. This page is not a substitute for a published policy.</p>
          </div>
          <div className="legal-verified-context">
            <h2>What is confirmed about ORINDLE</h2>
            <p>ORINDLE is an India-first classifieds marketplace where buyers and sellers connect directly. Buyers can browse and contact sellers for free. ORINDLE does not charge commission on completed buyer–seller sales.</p>
            <p>Seller plans are Free at ₹0 and Premium at ₹499 per month. Premium activates only after verified payment. Checkout and subscription management are not connected in this frontend.</p>
            <p>These product facts do not replace the unavailable legal policy text.</p>
          </div>
        </article>
        <aside className="legal-related" aria-labelledby="legal-related-heading">
          <h2 id="legal-related-heading">Related information</h2>
          <ul>
            <li><Link href="/help">Help centre</Link></li>
            <li><Link href="/safety-tips">Safety tips</Link></li>
            <li><Link href="/contact">Contact service status</Link></li>
            {documents.filter(item => item.route !== document.route).map(item => <li key={item.route}><Link href={item.route}>{item.title}</Link></li>)}
          </ul>
          <p className="legal-contact-note">The contact form currently cannot send messages. Do not rely on it to deliver a legal notice or grievance.</p>
        </aside>
      </div>
    </section>
  </>;
}
