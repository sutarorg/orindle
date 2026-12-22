import { NextResponse } from 'next/server';
import { asService } from '@/lib/server/db';
import { readBody } from '@/lib/server/body';
import { verifySvix } from '@/lib/server/email';
import { env, isConfigured } from '@/lib/server/env';
import { logError } from '@/lib/server/log';

export async function POST(request: Request) {
  const secret = env().resendWebhookSecret;
  if (!secret || !isConfigured()) return NextResponse.json({ status: 'unavailable' }, { status: 503 });
  const raw = await readBody(request, 100_000).then((b) => b.toString('utf8'), () => null);
  if (raw === null) return NextResponse.json({ status: 'too_large' }, { status: 413 });
  if (!verifySvix(secret, request.headers, raw)) return NextResponse.json({ status: 'invalid_signature' }, { status: 401 });
  try {
    const event = JSON.parse(raw) as { type?: string; data?: { email_id?: string } };
    if (event.type && event.data?.email_id) await asService((q) => q('select private.apply_email_event($1,$2,$3)', [request.headers.get('svix-id'), event.type, event.data!.email_id]));
    return NextResponse.json({ status: 'ok' });
  } catch (error) { logError('resend-webhook', error); return NextResponse.json({ status: 'error' }, { status: 500 }); }
}
