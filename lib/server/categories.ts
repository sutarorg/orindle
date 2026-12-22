import 'server-only';
import { cache } from 'react';
import { categories as artwork } from '@/lib/marketplace';
import { asViewer } from './db';
import { isConfigured } from './env';
import { logError } from './log';

export type PublicCategory = { slug: string; name: string; image: string | null; description: string; active: boolean };

/**
 * The database is canonical for which categories exist, their names and whether they are open.
 * The repository supplies artwork and descriptions, and the list shown before a database is connected.
 */
export const allCategories = cache(async (): Promise<PublicCategory[]> => {
  const fallback = () => artwork.map((c) => ({ ...c, active: true }));
  if (!isConfigured()) return fallback();
  try {
    const rows = await asViewer(null, (q) => q<{ slug: string; name: string; active: boolean }>('select slug, name, active from public.categories order by sort_order, name'));
    return rows.map((r) => {
      const art = artwork.find((c) => c.slug === r.slug);
      return { ...r, image: art?.image ?? null, description: art?.description ?? `${r.name} listings` };
    });
  } catch (error) { logError('categories', error); return fallback(); }
});

export const openCategories = async () => (await allCategories()).filter((c) => c.active);
