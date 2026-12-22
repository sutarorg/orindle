import { asViewer } from '@/lib/server/db';
import { isConfigured } from '@/lib/server/env';
import { getViewer } from '@/lib/server/session';
import { supabaseAdmin } from '@/lib/supabase/server';
import { logError } from '@/lib/server/log';
import { uuid } from '@/lib/validation';

const missing = () => new Response('Not found', { status: 404, headers: { 'Cache-Control': 'no-store' } });

/** Answered without opening the object: never leave a storage stream unconsumed for HEAD. */
export const HEAD = () => new Response(null, { status: 405, headers: { Allow: 'GET' } });

/** Streams a private object only if row level security lets this viewer see the listing image. */
export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const id = uuid.safeParse((await params).id);
  if (!id.success || !isConfigured()) return missing();
  const sql = `select i.path, i.thumb_path, (l.status = 'published') as public from public.listing_images i join public.listings l on l.id = i.listing_id where i.id = $1`;
  type Row = { path: string; thumb_path: string; public: boolean };
  try {
    let [row] = await asViewer(null, (q) => q<Row>(sql, [id.data]));
    const isPublic = Boolean(row);
    if (!row) {
      const viewer = await getViewer();
      if (viewer) [row] = await asViewer(viewer, (q) => q<Row>(sql, [id.data]));
    }
    if (!row) return missing();
    const { data, error } = await supabaseAdmin().storage.from('listing-media').download(new URL(request.url).searchParams.has('thumb') ? row.thumb_path : row.path);
    if (error || !data) return missing();
    return new Response(data.stream(), { headers: {
      'Content-Type': 'image/webp', 'X-Content-Type-Options': 'nosniff', 'Content-Disposition': 'inline',
      // Short public lifetime so removed listings disappear from caches quickly.
      'Cache-Control': isPublic ? 'public, max-age=300' : 'private, no-store',
    } });
  } catch (error) { logError('media', error); return missing(); }
}
