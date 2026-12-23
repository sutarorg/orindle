import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { guides } from '@/lib/guides';

type Props = { params: Promise<{ slug: string }> };

/** Owner-supplied SEO metadata per guide; page copy keeps the guide's own title and summary. */
const guideMeta: Record<string, { title: string; description: string; keywords: string[] }> = {
  'buy-safely-from-a-local-seller': { title: 'Buy Safely From a Local Seller', description: 'Use this checklist to assess an item, ask a seller questions, inspect goods before paying and avoid risky deposits, fake links and OTP scams.', keywords: ['how to buy safely from a local seller', 'safe second-hand buying tips India', 'inspect used item before buying', 'avoid advance payment scams', 'local classifieds buyer safety'] },
  'create-a-clear-and-trustworthy-listing': { title: 'Write a Clear, Trustworthy Classified Ad', description: 'Learn to write an accurate classified ad with a specific title, realistic price, honest condition details and clear photos while protecting personal data.', keywords: ['how to create a classified ad', 'write a good classified listing', 'classified ad title examples', 'photos for online listings', 'sell used items online safely'] },
  'arrange-a-safer-local-handoff': { title: 'Safer Local Handoff: Buyer & Seller Tips', description: 'Plan a safer in-person classified exchange. Agree on price and location, meet in a public place, inspect the item and verify payment in your own app.', keywords: ['safe local marketplace handoff', 'safe meeting place for buyer and seller', 'in-person classified exchange', 'inspect item before payment', 'verify UPI payment'] },
  'recognise-common-marketplace-scams': { title: 'Recognise Common Marketplace Scams', description: 'Learn to recognise marketplace scams, including fake courier fees, overpayment requests, suspicious links and attempts to steal OTPs or PINs.', keywords: ['online marketplace scams India', 'classified ad scams', 'fake courier fee scam', 'overpayment scam', 'OTP and PIN payment scam'] },
};

export function generateStaticParams() {
  return guides.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const guide = guides.find((item) => item.slug === slug);
  if (!guide) return { title: 'Guide not found' };
  const meta = guideMeta[slug];
  return {
    title: meta?.title ?? guide.title,
    description: meta?.description ?? guide.summary,
    ...(meta ? { keywords: meta.keywords } : {}),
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
