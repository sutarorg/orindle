import type { MetadataRoute } from 'next';
import { guides } from '@/lib/guides';
import { asViewer } from '@/lib/server/db';
import { MIN_INDEXABLE } from '@/lib/server/listings';
import { cities } from '@/lib/marketplace';
import { citySlug } from '@/lib/locations';
import { env, isConfigured } from '@/lib/server/env';
import { logError } from '@/lib/server/log';

export const dynamic = 'force-dynamic';

/** Public routes that are indexable and part of the product surface. */
const STATIC_ROUTES = [
  '/',
  '/categories',
  '/pricing',
  '/how-it-works',
  '/about',
  '/help',
  '/safety-tips',
  '/contact',
  '/guides',
  // Legal pages (owner-published 2026-12-23): always listed, rendered per request.
  '/terms',
  '/privacy',
  '/cookies',
  '/refund-policy',
  '/community-guidelines',
  '/prohibited-items',
  '/grievance',
  ...guides.map((g) => `/guides/${g.slug}`),
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = env().siteUrl ?? 'https://orindle.com';
  const entries: MetadataRoute.Sitemap = STATIC_ROUTES.map((route) => ({ url: `${base}${route}` }));
  if (isConfigured()) {
    try {
      const rows = await asViewer(null, (q) => q<{ slug: string; updated_at: Date }>("select slug, updated_at from public.listings where status = 'published' order by published_at desc limit 45000"));
      const hubs = await asViewer(null, (q) => q<{ path: string }>(`
        select '/categories/' || category_slug as path from public.listings where status = 'published' group by category_slug having count(*) >= $1
        union all select '/locations/' || city_slug from public.listings where status = 'published' and city_slug = any($2) group by city_slug having count(*) >= $1
        union all select '/locations/' || city_slug || '/' || category_slug from public.listings where status = 'published' and city_slug = any($2) group by city_slug, category_slug having count(*) >= $1`,
        [MIN_INDEXABLE, cities.map(citySlug)]));
      // Seller storefronts that have at least one published listing.
      const sellers = await asViewer(null, (q) => q<{ username: string }>(
        `select distinct p.username from public.public_profiles p join public.listings l on l.owner_id = p.id where l.status = 'published' limit 20000`));
      entries.push(...hubs.map((h) => ({ url: `${base}${h.path}` })));
      entries.push(...sellers.map((s) => ({ url: `${base}/seller/${s.username}` })));
      entries.push(...rows.map((r) => ({ url: `${base}/listing/${r.slug}`, lastModified: r.updated_at })));
    } catch (error) { logError('sitemap', error); }
  }
  return entries;
}
