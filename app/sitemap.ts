import type { MetadataRoute } from 'next';
import { guides } from '@/lib/guides';

export default function sitemap(): MetadataRoute.Sitemap {
  const base = 'https://orindle.com';
  const routes = ['/', '/categories', '/pricing', '/how-it-works', '/about', '/help', '/safety-tips', '/contact', '/guides'];
  const staticEntries = routes.map((route) => ({
    url: `${base}${route}`,
    lastModified: new Date('2026-12-20'),
    changeFrequency: route === '/' ? 'weekly' as const : 'monthly' as const,
    priority: route === '/' ? 1 : 0.7,
  }));
  const guideEntries = guides.map((guide) => ({
    url: `${base}/guides/${guide.slug}`,
    lastModified: new Date('2026-12-20'),
    changeFrequency: 'monthly' as const,
    priority: 0.6,
  }));
  return [...staticEntries, ...guideEntries];
}
