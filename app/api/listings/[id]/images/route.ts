import { NextResponse } from 'next/server';
import { randomUUID } from 'node:crypto';
import { asService, asViewer } from '@/lib/server/db';
import { isConfigured } from '@/lib/server/env';
import { limit, sameOrigin } from '@/lib/server/request';
import { getViewer } from '@/lib/server/session';
import { MAX_UPLOAD_BYTES, processPhoto } from '@/lib/server/images';
import { readBody } from '@/lib/server/body';
import { processDeletions } from '@/lib/server/maintenance';
import { supabaseAdmin } from '@/lib/supabase/server';
import { errorCode, errorMessage } from '@/lib/errors';
import { logError } from '@/lib/server/log';
import { uuid } from '@/lib/validation';

const reply = (status: number, message: string, extra: object = {}) => NextResponse.json({ message, ...extra }, { status, headers: { 'Cache-Control': 'no-store' } });
const STATUS: Record<string, number> = { not_found: 404, not_editable: 409, photo_limit: 409, invalid_image: 415, body_too_large: 413, rate_limited: 429, account_inactive: 403 };

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!sameOrigin(request)) return reply(403, 'Cross-site uploads are not accepted.');
  if (!isConfigured()) return reply(503, errorMessage(new Error('ORD:unavailable')));
  const viewer = await getViewer();
  if (!viewer) return reply(401, 'Sign in to continue.');
  if (!viewer.verified) return reply(403, 'Verify your email first.');
  const listing = uuid.safeParse((await params).id);
  if (!listing.success) return reply(404, errorMessage(new Error('ORD:not_found')));
  let stored: string[] = [];
  const bucket = () => supabaseAdmin().storage.from('listing-media');
  try {
    await limit(`upload:${viewer.id}`, 60, 3600);
    // Ownership is checked before any bytes are stored; attach_image checks again under lock.
    const owned = await asViewer(viewer, (q) => q('select 1 from public.listings where id = $1 and owner_id = $2', [listing.data, viewer.id]));
    if (!owned.length) throw new Error('ORD:not_found');
    const body = await readBody(request, MAX_UPLOAD_BYTES + 64_000);
    const form = await new Response(new Uint8Array(body), { headers: { 'Content-Type': request.headers.get('content-type') ?? '' } })
      .formData().catch(() => { throw new Error('ORD:invalid_image'); });
    const parts = [...form.entries()];
    const file = parts.length === 1 && parts[0]![0] === 'photo' ? parts[0]![1] : null;
    if (!(file instanceof File)) throw new Error('ORD:invalid_image');
    const photo = await processPhoto(Buffer.from(await file.arrayBuffer()));
    const stem = `${viewer.id}/${listing.data}/${randomUUID()}`;
    await asService((q) => q('select private.reserve_upload($1,$2)', [`${stem}.webp`, `${stem}-thumb.webp`]));
    stored = [`${stem}.webp`, `${stem}-thumb.webp`];
    for (const [path, data] of [[`${stem}.webp`, photo.full], [`${stem}-thumb.webp`, photo.thumb]] as const) {
      const { error } = await bucket().upload(path, data, { contentType: 'image/webp', upsert: false });
      if (error) throw new Error('ORD:unavailable');
    }
    const [row] = await asService((q) => q<{ id: string }>('select private.attach_image($1,$2,$3,$4,$5,$6,$7) as id', [viewer.id, listing.data, stored[0], stored[1], photo.width, photo.height, photo.bytes]));
    return reply(201, 'Photo uploaded.', { id: row!.id });
  } catch (error) {
    if (stored.length) await asService((q) => q('select private.release_upload($1,$2)', stored))
      .then(() => processDeletions(10)).catch((e) => logError('upload-cleanup', e));
    const code = errorCode(error);
    if (code === 'unknown' || code === 'unavailable') logError('upload', error);
    return reply(STATUS[code] ?? 503, code === 'unknown' ? 'The photo was not saved. Please try again.' : errorMessage(error));
  }
}
