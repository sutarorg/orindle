import type { MetadataRoute } from 'next';
import { env } from '@/lib/server/env';

export const dynamic = 'force-dynamic';
/** Crawl hints only. Access control is enforced on the server and in the database. */
export default function robots(): MetadataRoute.Robots {
  if (env().appEnv !== 'production') return { rules: { userAgent: '*', disallow: '/' } };
  return {
    rules: { userAgent: '*', allow: '/', disallow: ['/admin', '/api/', '/auth/', '/my-listings', '/enquiries', '/favourites', '/profile', '/settings', '/billing', '/subscription', '/analytics', '/post-ad'] },
    sitemap: `${env().siteUrl ?? 'https://orindle.com'}/sitemap.xml`,
  };
}
