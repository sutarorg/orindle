import { asService } from '@/lib/server/db';
import { isConfigured } from '@/lib/server/env';
import { sameOrigin, visitor } from '@/lib/server/request';
import { getViewer } from '@/lib/server/session';
import { logError } from '@/lib/server/log';
import { uuid } from '@/lib/validation';

export async function POST(request: Request) {
  const done = new Response(null, { status: 204 });
  if (!isConfigured() || !sameOrigin(request)) return done;
  try {
    const listing = uuid.parse(((await request.json()) as { listing?: string }).listing);
    const { visitorHash, bot } = await visitor();
    const viewer = await getViewer();
    if (!bot) await asService((q) => q('select private.record_view($1,$2,$3)', [listing, visitorHash, viewer?.id ?? null]));
  } catch (error) { logError('view', error); }
  return done;
}
