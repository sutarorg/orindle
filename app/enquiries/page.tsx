import type { Metadata } from 'next';
import { AccountShell } from '@/components/page-shell';
import { EnquiriesInbox } from '@/components/account/enquiries-inbox';
import { requireViewer } from '@/lib/server/session';
import { asViewer } from '@/lib/server/db';
import {
  resolveEnquiryScope,
  sanitizeEnquiryId,
  sanitizeSearchQuery,
  type EnquiryRecord,
  type LiveListingContext,
  type SafeParticipant,
} from '@/lib/enquiries-data';

export const metadata: Metadata = { title: 'Enquiries', robots: { index: false, follow: false } };

type RawEnquiryRow = {
  id: string;
  listing_id: string;
  listing_title: string;
  buyer_id: string;
  seller_id: string;
  message: string;
  reply_preference: string;
  reply_contact: string | null;
  status: string;
  created_at: Date;
};

export default async function EnquiriesPage({
  searchParams,
}: {
  searchParams: Promise<{ scope?: string | string[]; id?: string | string[]; q?: string | string[] }>;
}) {
  const viewer = await requireViewer('/enquiries');
  const params = await searchParams;
  const scope = resolveEnquiryScope(params.scope);
  const selectedId = sanitizeEnquiryId(params.id);
  const query = sanitizeSearchQuery(params.q);

  const rows = await asViewer(viewer, (q) =>
    q<RawEnquiryRow>(
      `select id, listing_id, listing_title, buyer_id, seller_id, message, reply_preference, reply_contact, status, created_at
       from public.enquiries
       where buyer_id = $1 or seller_id = $1
       order by created_at desc
       limit 200`,
      [viewer.id]
    )
  );

  const participantIds = Array.from(
    new Set(rows.map((r) => (r.seller_id === viewer.id ? r.buyer_id : r.seller_id)).filter((id) => id && id !== viewer.id))
  );
  const listingIds = Array.from(new Set(rows.map((r) => r.listing_id).filter(Boolean)));

  const [participants, liveListings] = await asViewer(viewer, async (q) => {
    const profileRows = participantIds.length
      ? await q<SafeParticipant>(
          'select id, username, display_name, city, state from public.public_profiles where id = any($1::uuid[])',
          [participantIds]
        )
      : [];
    // Left-joining public.listings under RLS returns ONLY currently published, non-expired listings (or seller's own visible listings).
    // We still restrict liveListing strictly to status='published' and not expired so unavailable listings never render broken links.
    const listingRows = listingIds.length
      ? await q<LiveListingContext>(
          `select l.id, l.slug, l.title, l.price_type, l.price_paise,
            (select i.id from public.listing_images i where i.listing_id = l.id order by i.position limit 1) as image_id
           from public.listings l
           where l.id = any($1::uuid[])
             and l.status = 'published'
             and coalesce(l.expires_at > now(), true)`,
          [listingIds]
        )
      : [];
    return [profileRows, listingRows] as const;
  });

  const participantMap = new Map(participants.map((p) => [p.id, p]));
  const listingMap = new Map(liveListings.map((l) => [l.id, l]));

  const items: EnquiryRecord[] = rows.map((r) => {
    const isReceived = r.seller_id === viewer.id;
    const counterpartyId = isReceived ? r.buyer_id : r.seller_id;
    return {
      ...r,
      created_at: r.created_at.toISOString(),
      isReceived,
      participant: participantMap.get(counterpartyId) ?? null,
      liveListing: listingMap.get(r.listing_id) ?? null,
    };
  });

  const receivedCount = items.filter((i) => i.isReceived).length;
  const sentCount = items.filter((i) => !i.isReceived).length;
  const newCount = items.filter((i) => i.isReceived && i.status === 'new').length;

  return (
    <AccountShell
      current="/enquiries"
      title="Enquiries"
      description="Read buyer enquiries on your listings, reply directly by the buyer's chosen contact method, and track enquiries you have sent."
      meta={
        <>
          <span className="acct-badge acct-badge-neutral">{receivedCount} received</span>
          <span className="acct-badge acct-badge-neutral">{sentCount} sent</span>
          {newCount > 0 && <span className="acct-badge acct-badge-forest">{newCount} new</span>}
        </>
      }
    >
      <EnquiriesInbox
        viewerId={viewer.id}
        initialItems={items}
        initialScope={scope}
        initialSelectedId={selectedId}
        initialQuery={query}
      />
    </AccountShell>
  );
}
