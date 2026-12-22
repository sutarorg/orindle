import { NextResponse } from 'next/server';
import { asService } from '@/lib/server/db';
import { verifySvix } from '@/lib/server/email';
import { env, isConfigured } from '@/lib/server/env';
import { logError } from '@/lib/server/log';

export async function POST(request: Request) {
  const secret = env().resendWebhookSecret;
  if (!secret || !isConfigured()) return NextResponse.json({ status: 'unavailable' }, { status: 503 });
  const raw = await request.text();
  if (raw.length > 100_000 || !verifySvix(secret, request.headers, raw)) return NextResponse.json({ status: 'invalid_signature' }, { status: 401 });
  try {
    const event = JSON.parse(raw) as { type?: string; data?: { email_id?: string } };
    if (event.type && event.data?.email_id) await asService((q) => q('select private.apply_email_event($1,$2,$3)', [request.headers.get('svix-id'), event.type, event.data!.email_id]));
    return NextResponse.json({ status: 'ok' });
  } catch (error) { logError('resend-webhook', error); return NextResponse.json({ status: 'error' }, { status: 500 }); }
}
