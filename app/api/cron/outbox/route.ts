import { NextResponse } from 'next/server';
import { timingSafeEqual } from 'node:crypto';
import { env, isConfigured } from '@/lib/server/env';
import { logError } from '@/lib/server/log';
import { runMaintenance } from '@/lib/server/maintenance';

export const dynamic = 'force-dynamic';

/** Scheduled worker: expiry, object cleanup and due email. Call with `Authorization: Bearer $CRON_SECRET`. */
export async function GET(request: Request) {
  const secret = env().cronSecret;
  const given = Buffer.from(request.headers.get('authorization') ?? '');
  const expected = Buffer.from(`Bearer ${secret}`);
  if (!secret || secret.length < 32 || given.length !== expected.length || !timingSafeEqual(given, expected)) return NextResponse.json({ status: 'unauthorized' }, { status: 401 });
  if (!isConfigured()) return NextResponse.json({ status: 'unavailable' }, { status: 503 });
  try {
    const result = await runMaintenance();
    return NextResponse.json(result ? { status: 'ok', ...result } : { status: 'already_running' });
  } catch (error) { logError('cron', error); return NextResponse.json({ status: 'error' }, { status: 500 }); }
}
