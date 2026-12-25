export type EnquiryScope = 'received' | 'sent';
export type EnquiryStatus = 'new' | 'read' | 'replied' | 'closed';
export type ReplyPreference = 'email' | 'phone';

export type SafeParticipant = {
  id: string;
  username: string | null;
  display_name: string | null;
  city: string | null;
  state: string | null;
};

export type LiveListingContext = {
  id: string;
  slug: string;
  title: string;
  price_type: string;
  price_paise: string | null;
  image_id: string | null;
};

export type EnquiryRecord = {
  id: string;
  listing_id: string;
  listing_title: string;
  buyer_id: string;
  seller_id: string;
  message: string;
  reply_preference: string;
  reply_contact: string | null;
  status: string;
  created_at: string;
  isReceived: boolean;
  participant: SafeParticipant | null;
  liveListing: LiveListingContext | null;
};

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function resolveEnquiryScope(raw: string | string[] | undefined): EnquiryScope {
  const val = Array.isArray(raw) ? raw[0] : raw;
  return val === 'sent' ? 'sent' : 'received';
}

export function sanitizeEnquiryId(raw: string | string[] | undefined): string | null {
  const val = Array.isArray(raw) ? raw[0] : raw;
  return typeof val === 'string' && UUID_RE.test(val) ? val : null;
}

export function sanitizeSearchQuery(raw: string | string[] | undefined): string {
  const val = Array.isArray(raw) ? raw[0] : raw;
  return typeof val === 'string' ? val.trim().slice(0, 100) : '';
}

export function enquiryStatusMeta(status: string): { label: string; badgeClass: string } {
  switch (status) {
    case 'new':
      return { label: 'New', badgeClass: 'acct-badge acct-badge-forest' };
    case 'read':
      return { label: 'Read', badgeClass: 'acct-badge acct-badge-info' };
    case 'replied':
      return { label: 'Replied', badgeClass: 'acct-badge acct-badge-success' };
    case 'closed':
      return { label: 'Closed', badgeClass: 'acct-badge acct-badge-neutral' };
    default:
      return {
        label: status ? status.replaceAll('_', ' ') : 'Unknown',
        badgeClass: 'acct-badge acct-badge-neutral',
      };
  }
}

/** Safe initials derived strictly from the safe display name (never email or private data). */
export function participantDisplayName(participant: SafeParticipant | null, isReceived: boolean): string {
  const name = participant?.display_name?.trim();
  if (name) return name;
  const handle = participant?.username?.trim();
  if (handle) return `@${handle}`;
  return isReceived ? 'Buyer' : 'Seller';
}

export function participantInitials(name: string): string {
  const cleaned = name.replace(/^@/, '').trim();
  if (!cleaned) return '?';
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0]![0] ?? ''}${parts[1]![0] ?? ''}`.toUpperCase();
  }
  return cleaned.slice(0, 2).toUpperCase();
}

export function filterEnquiries(list: EnquiryRecord[], query: string): EnquiryRecord[] {
  const needle = query.trim().toLowerCase();
  if (!needle) return list;
  return list.filter((item) => {
    const name = participantDisplayName(item.participant, item.isReceived).toLowerCase();
    const handle = (item.participant?.username ?? '').toLowerCase();
    const listing = item.listing_title.toLowerCase();
    const message = item.message.toLowerCase();
    return name.includes(needle) || handle.includes(needle) || listing.includes(needle) || message.includes(needle);
  });
}

export function buildEnquiryHref(scope: EnquiryScope, id: string | null, query: string): string {
  const params = new URLSearchParams();
  if (scope === 'sent') params.set('scope', 'sent');
  if (id) params.set('id', id);
  if (query.trim()) params.set('q', query.trim());
  const qs = params.toString();
  return qs ? `/enquiries?${qs}` : '/enquiries';
}

export function formatEnquiryShortDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    timeZone: 'Asia/Kolkata',
  });
}

export function formatEnquiryFullDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return `${date.toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
    timeZone: 'Asia/Kolkata',
  })} IST`;
}
