import type { Metadata } from 'next';
import { Clock3 } from 'lucide-react';
import { ContactForm } from '@/components/contact-form';
import { env } from '@/lib/server/env';

export const metadata: Metadata = { title: 'Contact', description: 'Contact ORINDLE support.', alternates: { canonical: '/contact' } };

export default async function ContactPage({ searchParams }: { searchParams: Promise<{ kind?: string }> }) {
  const { kind } = await searchParams;
  const { legal } = env();
  const officer = [legal.officerName, legal.officerEmail, legal.officerPhone].filter(Boolean).join(' · ');
  const care = [legal.careEmail, legal.carePhone].filter(Boolean).join(' · ');
  return <>
    <section className="page-intro"><div className="container page-heading"><span className="eyebrow">Contact</span><h1>Get in touch</h1><p>Send a question, complaint, appeal or privacy request. You get a reference number once it is saved.</p></div></section>
    <section className="page-body"><div className="container form-layout">
      <div><ContactForm key={kind} kind={kind} /></div>
      <aside className="content-panel"><h2>Response time</h2><p>Our typical first-response target is 1–4 hours after a message is successfully received.</p>
        <div className="notice"><Clock3 size={18} aria-hidden="true" /><p>This is a target, not a guaranteed resolution time. A reference confirms we stored your message, not that an email has reached you.</p></div>
        {care && <p><strong>Customer care:</strong> {care}</p>}{officer && <p><strong>Grievance officer:</strong> {officer}</p>}</aside>
    </div></section>
  </>;
}
