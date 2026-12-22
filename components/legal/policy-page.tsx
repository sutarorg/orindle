import Link from 'next/link';
import { notFound } from 'next/navigation';
import { policyDocuments } from '@/lib/policies';

const relatedPolicies = [
  ['Terms of Service', '/terms'],
  ['Privacy Policy', '/privacy'],
  ['Cookie Policy', '/cookies'],
  ['Refund and Cancellation Policy', '/refund-policy'],
  ['Prohibited Items', '/prohibited-items'],
  ['Community Guidelines', '/community-guidelines'],
  ['Grievance Redressal', '/grievance'],
] as const;

export function PolicyPage({ slug }: { slug: string }) {
  const document = policyDocuments[slug];
  if (!document) notFound();

  return <>
    <section className="page-intro legal-intro">
      <div className="container page-heading">
        <span className="eyebrow">ORINDLE policy</span>
        <h1>{document.title}</h1>
        <p>{document.summary}</p>
      </div>
    </section>
    <section className="page-body legal-body">
      <div className="container legal-layout">
        <article className="content-panel prose policy-document">
          <div className="policy-service-note"><strong>Service status:</strong> ORINDLE connects buyers and sellers directly and charges no commission on completed sales. Some services described here—such as accounts, live listings, contact delivery and checkout—are not connected in this frontend.</div>
          {document.sections.map((section) => <section key={section.heading}>
            <h2>{section.heading}</h2>
            {section.paragraphs?.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
            {section.bullets && <ul>{section.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}</ul>}
          </section>)}
        </article>
        <aside className="legal-related" aria-labelledby="policy-links-heading">
          <h2 id="policy-links-heading">Related policies</h2>
          <ul>{relatedPolicies.filter(([, href]) => href !== `/${document.slug}`).map(([title, href]) => <li key={href}><Link href={href}>{title}</Link></li>)}</ul>
          <p className="legal-contact-note">Need help? Visit the <Link href="/help">Help centre</Link> or <Link href="/contact">Contact page</Link>. Contact delivery is not active in this frontend.</p>
        </aside>
      </div>
    </section>
  </>;
}
