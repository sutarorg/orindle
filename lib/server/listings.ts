import 'server-only';
import { asViewer, type DbIdentity } from './db';
import { filterSql, type SearchFilters } from '@/lib/search-params';
import { isConfigured } from './env';
import { logError } from './log';

export type ListingCard = {
  id: string; slug: string; title: string; price_type: string; price_paise: string | null; condition: string | null;
  city: string | null; state: string | null; status: string; image_id: string | null; published_at: Date | null; sponsored?: boolean;
};
const CARD = `l.id, l.slug, l.title, l.price_type, l.price_paise, l.condition, l.city, l.state, l.status, l.published_at,
  (select i.id from public.listing_images i where i.listing_id = l.id order by i.position limit 1) as image_id`;
export const PAGE_SIZE = 20;

/** Organic results are never reordered by payment. Sponsored matches are a separate, labelled block. */
export async function searchListings(filters: SearchFilters) {
  const { where, order, params } = filterSql(filters);
  return asViewer(null, async (q) => {
    // Chosen first so the same listings can be left out of the organic list: no card appears twice.
    const promoted = await q<ListingCard>(`select ${CARD}, true as sponsored from public.listings l where ${where} and l.id in (select public.featured_listing_ids()) order by md5(l.id::text || current_date::text) limit 3`, params);
    const excluded = `$${params.length + 1}::uuid[]`;
    const items = await q<ListingCard>(`select ${CARD} from public.listings l where ${where} and l.id <> all(${excluded}) order by ${order} limit ${PAGE_SIZE + 1} offset ${(filters.page - 1) * PAGE_SIZE}`, [...params, promoted.map((p) => p.id)]);
    const sponsored = filters.page === 1 ? promoted : [];
    const total = await q<{ n: number }>(`select count(*)::int as n from public.listings l where ${where}`, params);
    return { items: items.slice(0, PAGE_SIZE), sponsored, total: total[0]?.n ?? 0, hasNext: items.length > PAGE_SIZE };
  });
}

export const recentListings = (limit = 8) =>
  asViewer(null, (q) => q<ListingCard>(`select ${CARD} from public.listings l where l.status = 'published' order by l.published_at desc, l.id limit $1`, [limit]));

export type ListingDetail = ListingCard & {
  owner_id: string; description: string; category_slug: string; category_name: string; locality: string | null; pin_code: string | null;
  status_reason: string | null; version: number;
  images: { id: string; width: number; height: number }[];
  seller: { username: string; display_name: string; city: string | null; created_at: Date; storefront: boolean } | null;
};

/** RLS decides visibility: public sees published; owners and authorised staff also see other states. */
export async function getListing(by: 'slug' | 'id', value: string, viewer: DbIdentity | null): Promise<ListingDetail | null> {
  return asViewer(viewer, async (q) => {
    const [row] = await q<ListingDetail>(`select ${CARD}, l.owner_id, l.description, l.category_slug, c.name as category_name, l.locality, l.pin_code, l.status_reason, l.version
      from public.listings l join public.categories c on c.slug = l.category_slug where l.${by} = $1`, [value]);
    if (!row) return null;
    row.images = await q('select id, width, height from public.listing_images where listing_id = $1 order by position', [row.id]);
    const [seller] = await q('select username, display_name, city, created_at, storefront from public.public_profiles where id = $1', [row.owner_id]);
    row.seller = (seller as ListingDetail['seller']) ?? null;
    return row;
  });
}

export type MyListingRow = ListingCard & {
  locality: string | null;
  category_name: string | null;
  status_reason: string | null;
  updated_at: Date;
  expires_at: Date | null;
  version: number;
  views: number;
  enquiries: number;
};

/** `statuses` null = every status except archived (the "All" view). Otherwise only the listed real statuses. */
export const myListings = (viewer: DbIdentity, statuses: readonly string[] | null) =>
  asViewer(viewer, (q) => q<MyListingRow>(
    `select ${CARD}, l.locality, c.name as category_name, l.status_reason, l.updated_at, l.expires_at, l.version,
      (select coalesce(sum(views),0)::int from public.listing_view_daily v where v.listing_id = l.id) as views,
      (select count(*)::int from public.enquiries e where e.listing_id = l.id) as enquiries
     from public.listings l left join public.categories c on c.slug = l.category_slug where l.owner_id = $1
       and (($2::text[] is null and l.status <> 'archived') or l.status::text = any($2::text[]))
     order by l.updated_at desc limit 100`, [viewer.id, statuses ? [...statuses] : null]));

/** Real per-status counts for the seller's own listings (archived excluded). */
export const myListingStatusCounts = (viewer: DbIdentity) =>
  asViewer(viewer, (q) => q<{ status: string; n: number }>(
    `select status::text as status, count(*)::int as n from public.listings where owner_id = $1 and status <> 'archived' group by status`, [viewer.id]));

export const activeCategories = () =>
  asViewer(null, (q) => q<{ slug: string; name: string; condition_applicable: boolean }>('select slug, name, condition_applicable from public.categories where active order by sort_order, name'));

/** A category or city page is indexable only with this much real inventory (no thin pages). */
export const MIN_INDEXABLE = 3;

export async function inventoryCount(category: string | null, citySlug: string | null) {
  const [row] = await asViewer(null, (q) => q<{ n: number }>(
    `select count(*)::int as n from public.listings where status = 'published' and ($1::text is null or category_slug = $1) and ($2::text is null or city_slug = $2)`, [category, citySlug]));
  return row?.n ?? 0;
}

export async function indexable(category: string | null, citySlug: string | null) {
  if (!isConfigured()) return false;
  try { return (await inventoryCount(category, citySlug)) >= MIN_INDEXABLE; }
  catch (error) { logError('indexable', error); return false; }
}
