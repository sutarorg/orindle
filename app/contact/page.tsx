import type { Metadata } from 'next';
import { Clock3 } from 'lucide-react';
import { ContactForm } from '@/components/contact-form';
import { env, isConfigured } from '@/lib/server/env';
import { asViewer } from '@/lib/server/db';
import { logError } from '@/lib/server/log';

export const metadata: Metadata = { title: 'Contact Support', description: 'Contact ORINDLE for help with accounts, listings, buyer enquiries, complaints, appeals or privacy requests. A reference number appears when your message is saved.', keywords: ['ORINDLE contact support', 'ORINDLE customer support', 'ORINDLE contact', 'classifieds website complaint', 'marketplace grievance contact'], alternates: { canonical: '/contact' } };

async function responseTarget() {
  if (!isConfigured()) return null;
  try { return (await asViewer(null, (q) => q<{ h: number | null }>('select public.contact_response_target() as h')))[0]?.h ?? null; }
  catch (error) { logError('contact-target', error); return null; }
}

export default async function ContactPage({ searchParams }: { searchParams: Promise<{ kind?: string }> }) {
  const { kind } = await searchParams;
  const { legal } = env();
  const hours = await responseTarget();
  const officer = [legal.officerName, legal.officerEmail, legal.officerPhone].filter(Boolean).join(' · ');
  const care = [legal.careEmail, legal.carePhone].filter(Boolean).join(' · ');
  return <>
    <section className="page-intro"><div className="container page-heading"><span className="eyebrow">Contact</span><h1>Get in touch</h1><p>Send a question, complaint, appeal or privacy request. You get a reference number once it is saved.</p></div></section>
    <section className="page-body"><div className="container form-layout">
      <div><ContactForm key={kind} kind={kind} /></div>
      <aside className="content-panel"><h2>Response time</h2><p>{hours ? `Our target for a first response is ${hours} hour${hours === 1 ? '' : 's'} after a message is successfully received.` : 'No response-time target has been published yet.'}</p>
        <div className="notice"><Clock3 size={18} aria-hidden="true" /><p>This is a target, not a guaranteed resolution time. A reference confirms we stored your message, not that an email has reached you.</p></div>
        {care && <p><strong>Customer care:</strong> {care}</p>}{officer && <p><strong>Grievance officer:</strong> {officer}</p>}</aside>
    </div></section>
  </>;
}
