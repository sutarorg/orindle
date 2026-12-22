import Link from 'next/link';
import { notFound } from 'next/navigation';
import { policyDocuments } from '@/lib/policies';
import { env } from '@/lib/server/env';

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

  const officer = env().legal;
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
          <div className="policy-service-note"><strong>Draft:</strong> this text has not yet been approved by legal counsel.</div>
          {document.sections.map((section) => <section key={section.heading}>
            <h2>{section.heading}</h2>
            {section.paragraphs?.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
            {section.bullets && <ul>{section.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}</ul>}
          </section>)}
          {slug === 'grievance' && officer.officerName && <section><h2>Contact the grievance officer</h2><p>{officer.officerName}{officer.officerEmail ? ` · ${officer.officerEmail}` : ''}{officer.officerPhone ? ` · ${officer.officerPhone}` : ''}</p></section>}
        </article>
        <aside className="legal-related" aria-labelledby="policy-links-heading">
          <h2 id="policy-links-heading">Related policies</h2>
          <ul>{relatedPolicies.filter(([, href]) => href !== `/${document.slug}`).map(([title, href]) => <li key={href}><Link href={href}>{title}</Link></li>)}</ul>
          <p className="legal-contact-note">Need help? Visit the <Link href="/help">Help centre</Link> or <Link href="/contact">Contact page</Link>.</p>
        </aside>
      </div>
    </section>
  </>;
}
