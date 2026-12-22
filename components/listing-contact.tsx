'use client';
import { useEffect, useState } from 'react';
import { Phone, MessageCircle } from 'lucide-react';
import { useActionState } from 'react';
import { revealContact, type ContactResult } from '@/app/actions/account';

export function ContactReveal({ listingId }: { listingId: string }) {
  const [state, action, pending] = useActionState(revealContact, {} as ContactResult);
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  return <form action={action}>
    <input type="hidden" name="listing" value={listingId} />
    {!state.phone && <button className="button button-lime" disabled={!ready || pending}>{pending ? 'Checking…' : 'Show contact options'}</button>}
    {state.phone && <div className="inline-actions">
      {state.call && <a className="button button-lime" href={`tel:${state.phone}`}><Phone size={16} aria-hidden="true" /> Call {state.phone}</a>}
      {state.whatsapp && <a className="button button-outline" href={`https://wa.me/${state.phone.replace('+', '')}`} rel="noopener noreferrer nofollow" target="_blank"><MessageCircle size={16} aria-hidden="true" /> WhatsApp</a>}
    </div>}
    <p role="status" aria-live="polite">{state.message}</p>
  </form>;
}

/** Counts a view from a real browser; the server deduplicates per day and excludes the owner. */
export function ViewBeacon({ listingId }: { listingId: string }) {
  useEffect(() => { fetch('/api/listings/view', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ listing: listingId }), keepalive: true }).catch(() => {}); }, [listingId]);
  return null;
}
