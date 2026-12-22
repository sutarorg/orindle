import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { PageShell, Empty } from '@/components/page-shell';
import { ListingCards } from '@/components/listing-card';
import { asViewer } from '@/lib/server/db';
import { isConfigured } from '@/lib/server/env';
import type { ListingCard } from '@/lib/server/listings';

type Props = { params: Promise<{ username: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: `Seller ${(await params).username.slice(0, 30)}`, robots: { index: false, follow: true } };
}
export default async function SellerPage({ params }: Props) {
  const { username } = await params;
  if (!isConfigured() || !/^[a-z0-9-]{3,30}$/.test(username)) notFound();
  const data = await asViewer(null, async (q) => {
    const [seller] = await q<{ id: string; display_name: string; bio: string; city: string | null; state: string | null; created_at: Date; storefront: boolean }>('select * from public.public_profiles where username = $1', [username]);
    if (!seller) return null;
    const items = await q<ListingCard>(`select l.*, (select i.id from public.listing_images i where i.listing_id = l.id order by position limit 1) as image_id from public.listings l where l.owner_id = $1 and l.status = 'published' order by l.published_at desc limit 30`, [seller.id]);
    return { seller, items };
  });
  if (!data) notFound();
  const { seller, items } = data;
  return <PageShell eyebrow={seller.storefront ? 'Premium seller storefront' : 'Seller profile'} title={seller.display_name || username} description={<>{[seller.city, seller.state].filter(Boolean).join(', ')}{seller.city ? ' · ' : ''}Member since {seller.created_at.getFullYear()}</>}>
    {seller.bio && <p className="content-panel preserve-lines">{seller.bio}</p>}
    {items.length ? <ListingCards items={items} /> : <Empty title="No published listings right now" />}
  </PageShell>;
}
