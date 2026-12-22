'use client';
import { useEffect, useState, type FormEvent } from 'react';

const KINDS = { contact: 'General question or support', grievance: 'Grievance or complaint', appeal: 'Appeal a moderation decision', privacy: 'Privacy request' };

export function ContactForm({ kind = 'contact' }: { kind?: string }) {
  const [busy, setBusy] = useState(false);
  const [ready, setReady] = useState(false);
  const [result, setResult] = useState<{ ok: boolean; message: string }>();
  useEffect(() => setReady(true), []);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true); setResult(undefined);
    const form = e.currentTarget;
    try {
      const response = await fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.fromEntries(new FormData(form))) });
      const body = (await response.json()) as { message?: string; reference?: string };
      const ok = response.status === 201 && Boolean(body.reference);
      setResult({ ok, message: body.message ?? 'We could not confirm receipt.' });
      if (ok) form.reset();
    } catch { setResult({ ok: false, message: 'We could not reach the service. Your text is still here; please try again.' }); }
    setBusy(false);
  }
  return <form onSubmit={submit} method="post" className="form-fields">
    <div className="field"><label htmlFor="contact-kind">What is this about?</label><select id="contact-kind" name="kind" defaultValue={kind in KINDS ? kind : 'contact'}>{Object.entries(KINDS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></div>
    <div className="field"><label htmlFor="contact-name">Name</label><input id="contact-name" name="name" autoComplete="name" required maxLength={100} /></div>
    <div className="field"><label htmlFor="contact-email">Email</label><input id="contact-email" name="email" type="email" autoComplete="email" required maxLength={254} /></div>
    <div className="field"><label htmlFor="contact-subject">Subject</label><input id="contact-subject" name="subject" required minLength={3} maxLength={160} /></div>
    <div className="field"><label htmlFor="contact-message">Message</label><textarea id="contact-message" name="message" required minLength={10} maxLength={5000} /><small>Do not include passwords, OTPs or payment credentials.</small></div>
    <div className="hp" aria-hidden="true"><label htmlFor="contact-website">Leave empty</label><input id="contact-website" name="website" tabIndex={-1} autoComplete="off" /></div>
    <p className="muted small">We use these details to respond. See the <a href="/privacy">Privacy notice</a>.</p>
    <div className="form-actions"><button className="button button-lime" disabled={busy || !ready}>{busy ? 'Sending…' : 'Send message'}</button></div>
    <p className={result ? `form-message ${result.ok ? 'form-message-ok' : 'form-message-error'}` : 'sr-only'} role="status" aria-live="polite">{result?.message}</p>
  </form>;
}
