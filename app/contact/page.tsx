import type { Metadata } from 'next';
import { Clock3 } from 'lucide-react';
import { ContactForm } from '@/components/contact-form';

export const metadata: Metadata = {
  title: 'Contact',
  description: 'Contact ORINDLE support and learn about response times.',
  alternates: { canonical: '/contact' },
};

export default function ContactPage() {
  return <>
    <section className="page-intro">
      <div className="container page-heading">
        <span className="eyebrow">Contact</span>
        <h1>Get in touch</h1>
        <p>Send a question or feedback. The contact service is being prepared and does not submit messages yet.</p>
      </div>
    </section>
    <section className="page-body">
      <div className="container form-layout">
        <div><ContactForm /></div>
        <aside className="content-panel">
          <h2>Response time</h2>
          <p>Our typical first-response target is 1–4 hours after a message is successfully received.</p>
          <div className="notice"><Clock3 size={18}/><p>This is a response-time target, not a guaranteed resolution. Contact delivery is not connected in this frontend, so the form cannot currently confirm receipt.</p></div>
        </aside>
      </div>
    </section>
  </>;
}
