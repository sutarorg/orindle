import 'server-only';
import { createHmac, timingSafeEqual } from 'node:crypto';
import { asService } from './db';
import { env, emailConfigured } from './env';
import { logError } from './log';

type Outbox = { id: string; template: string; recipient: string; payload: Record<string, string | null> };

export function renderEmail(template: string, p: Record<string, string | null>, siteUrl: string) {
  const url = (path: string) => `${siteUrl}${path}`;
  switch (template) {
    case 'new_enquiry': return { subject: 'You have a new enquiry on ORINDLE', text: `A buyer sent an enquiry about "${p.listingTitle}".\nSign in to read it: ${url('/enquiries')}` };
    case 'ticket_received': return { subject: `ORINDLE received your message (${p.reference})`, text: `Reference: ${p.reference}\nType: ${p.kind}\nSubject: ${p.subject}\n\nCopy of what we recorded:\n${p.message}\n\nThis confirms receipt, not resolution.` };
    case 'ticket_reply': return { subject: `Reply to ${p.reference}`, text: `${p.body}\n\nReference: ${p.reference}` };
    case 'listing_decision': return { subject: `Listing update: ${p.title}`, text: `Your listing "${p.title}" is now: ${p.status}.\n${p.reason ? `Reason: ${p.reason}\n` : ''}Manage it: ${url('/my-listings')}\nTo appeal a decision: ${url('/contact?kind=appeal')}` };
    default: throw new Error('unknown email template');
  }
}

/** Claims queued rows, sends with an idempotency key, records provider acceptance (not delivery). */
export async function processOutbox(max = 10) {
  if (!emailConfigured()) return { configured: false, sent: 0, failed: 0 };
  const { resendApiUrl, resendKey, resendFrom, siteUrl } = env();
  const rows = await asService((q) => q<Outbox>('select * from private.claim_outbox($1)', [max]));
  let sent = 0, failed = 0;
  for (const row of rows) {
    let providerId: string | null = null, failure: string | null = null;
    try {
      const message = renderEmail(row.template, row.payload, siteUrl ?? '');
      const response = await fetch(`${resendApiUrl}/emails`, {
        method: 'POST', signal: AbortSignal.timeout(8000),
        headers: { Authorization: `Bearer ${resendKey}`, 'Content-Type': 'application/json', 'Idempotency-Key': `orindle-${row.id}` },
        body: JSON.stringify({ from: resendFrom, to: [row.recipient], ...message }),
      });
      if (!response.ok) failure = `http_${response.status}`;
      else {
        providerId = ((await response.json()) as { id?: string }).id || null;
        if (!providerId) failure = 'missing_provider_id';
      }
    } catch (error) { failure = 'network'; logError('email', error); }
    await asService((q) => q('select private.finish_outbox($1,$2,$3)', [row.id, providerId, failure]));
    if (failure) failed++; else sent++;
  }
  return { configured: true, sent, failed };
}

/** Svix scheme used by Resend: HMAC-SHA256 over "id.timestamp.body", five-minute tolerance. */
export function verifySvix(secret: string, headers: Headers, rawBody: string, now = Date.now()) {
  const id = headers.get('svix-id'), timestamp = headers.get('svix-timestamp'), signatures = headers.get('svix-signature');
  if (!secret || !id || !timestamp || !signatures || !(Math.abs(now / 1000 - Number(timestamp)) <= 300)) return false;
  const expected = createHmac('sha256', Buffer.from(secret.replace(/^whsec_/, ''), 'base64')).update(`${id}.${timestamp}.${rawBody}`).digest();
  return signatures.split(' ').some((entry) => {
    const [version, value] = entry.split(',');
    const received = Buffer.from(value ?? '', 'base64');
    return version === 'v1' && received.length === expected.length && timingSafeEqual(received, expected);
  });
}
