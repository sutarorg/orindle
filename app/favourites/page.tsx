import type { Metadata } from 'next';
import Link from 'next/link';
import { Search } from 'lucide-react';
import { AccountShell } from '@/components/page-shell';
import { FavouritesGrid, type SerializedFavourite } from '@/components/account/favourites-grid';
import { requireViewer } from '@/lib/server/session';
import { asViewer } from '@/lib/server/db';

export const metadata: Metadata = { title: 'Favourites', robots: { index: false, follow: false } };

type FavouriteQueryRow = {
  listing_id: string;
  saved_title: string;
  saved_slug: string;
  stored_available: boolean;
  saved_at: Date;
  live_title: string | null;
  live_slug: string | null;
  price_type: string | null;
  price_paise: string | null;
  condition: string | null;
  city: string | null;
  state: string | null;
  category_name: string | null;
  image_id: string | null;
};

export default async function FavouritesPage() {
  const viewer = await requireViewer('/favourites');

  // Inspecting my_favourites() confirmed it returns (listing_id, title, slug, available, saved_at) scoped to auth.uid().
  // Existing RLS policies (listings_public, images_follow_listing, categories_read) permit left-joining live published listings
  // under asViewer with zero schema migration, while treating any non-public or expired listing as unavailable.
  const rows = await asViewer(viewer, (q) =>
    q<FavouriteQueryRow>(
      `select f.listing_id, f.title as saved_title, f.slug as saved_slug, f.available as stored_available, f.saved_at,
              l.title as live_title, l.slug as live_slug, l.price_type, l.price_paise, l.condition, l.city, l.state,
              c.name as category_name,
              (select i.id from public.listing_images i where i.listing_id = l.id order by i.position limit 1) as image_id
       from public.my_favourites() f
       left join public.listings l
         on l.id = f.listing_id
        and l.status = 'published'
        and coalesce(l.expires_at > now(), true)
       left join public.categories c on c.slug = l.category_slug
       order by f.saved_at desc`
    )
  );

  const items: SerializedFavourite[] = rows.map((row) => {
    const isAvailable = Boolean(row.stored_available && row.live_title && row.live_slug);
    return {
      listing_id: row.listing_id,
      title: isAvailable ? row.live_title! : row.saved_title || 'Unavailable listing',
      slug: isAvailable ? row.live_slug : null,
      available: isAvailable,
      price_type: isAvailable ? row.price_type : null,
      price_paise: isAvailable ? row.price_paise : null,
      condition: isAvailable ? row.condition : null,
      city: isAvailable ? row.city : null,
      state: isAvailable ? row.state : null,
      category_name: isAvailable ? row.category_name : null,
      image_id: isAvailable ? row.image_id : null,
      saved_at: row.saved_at ? row.saved_at.toISOString() : null,
    };
  });

  const availableCount = items.filter((i) => i.available).length;
  const unavailableCount = items.length - availableCount;

  return (
    <AccountShell
      current="/favourites"
      title="Favourites"
      description="Listings you have saved to revisit. Availability updates automatically if a seller pauses, sells, or removes an ad."
      meta={
        <span className="acct-badge acct-badge-neutral">
          {items.length} {items.length === 1 ? 'saved listing' : 'saved listings'}
          {items.length > 0 && unavailableCount > 0 ? ` · ${availableCount} available, ${unavailableCount} unavailable` : ''}
        </span>
      }
      action={
        <Link className="acct-btn acct-btn-primary" href="/search">
          <Search size={16} aria-hidden="true" /> Browse listings
        </Link>
      }
    >
      <FavouritesGrid initialItems={items} />
    </AccountShell>
  );
}
