import { NextResponse } from 'next/server';
import { timingSafeEqual } from 'node:crypto';
import { asService } from '@/lib/server/db';
import { processOutbox } from '@/lib/server/email';
import { env, isConfigured } from '@/lib/server/env';
import { logError } from '@/lib/server/log';

/** Scheduled worker: send due email and expire listings. Call with `Authorization: Bearer $CRON_SECRET`. */
export async function GET(request: Request) {
  const secret = env().cronSecret;
  const given = Buffer.from(request.headers.get('authorization') ?? '');
  const expected = Buffer.from(`Bearer ${secret}`);
  if (!secret || secret.length < 32 || given.length !== expected.length || !timingSafeEqual(given, expected)) return NextResponse.json({ status: 'unauthorized' }, { status: 401 });
  if (!isConfigured()) return NextResponse.json({ status: 'unavailable' }, { status: 503 });
  try {
    const [row] = await asService((q) => q<{ n: number }>('select private.expire_listings() as n'));
    return NextResponse.json({ status: 'ok', expired: row!.n, email: await processOutbox(25) });
  } catch (error) { logError('cron', error); return NextResponse.json({ status: 'error' }, { status: 500 }); }
}
