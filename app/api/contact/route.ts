import { NextResponse, after } from 'next/server';
import { z } from 'zod';
import { ticketInput } from '@/lib/validation';
import { asService } from '@/lib/server/db';
import { processOutbox } from '@/lib/server/email';
import { isConfigured } from '@/lib/server/env';
import { limit, sameOrigin, visitor } from '@/lib/server/request';
import { getViewer } from '@/lib/server/session';
import { errorCode, errorMessage } from '@/lib/errors';
import { readBody } from '@/lib/server/body';
import { logError } from '@/lib/server/log';

const reply = (status: number, body: Record<string, string>) => NextResponse.json(body, { status, headers: { 'Cache-Control': 'no-store' } });

/** 201 means the message is stored. Email notification is queued separately and is not implied. */
export async function POST(request: Request) {
  if (!sameOrigin(request)) return reply(403, { status: 'rejected', message: 'Cross-site requests are not accepted.' });
  if (!isConfigured()) return reply(503, { status: 'unavailable', message: 'We cannot receive messages right now. Nothing was saved.' });
  try {
    const raw = (await readBody(request, 20_000)).toString('utf8');
    const body = JSON.parse(raw) as Record<string, unknown>;
    if (body.website) return reply(400, { status: 'rejected', message: 'The message could not be accepted.' });
    const input = ticketInput.parse(body);
    const { ipHash } = await visitor();
    await limit(`ticket:ip:${ipHash}`, 10, 3600);
    const viewer = await getViewer();
    const [row] = await asService((q) => q<{ r: string }>('select private.submit_ticket($1,$2,$3,$4,$5,$6) as r', [input.kind, viewer?.id ?? null, input.name, input.email, input.subject, input.message]));
    after(() => processOutbox().catch((e) => logError('outbox', e)));
    return reply(201, { status: 'received', reference: row!.r, message: `Received. Your reference is ${row!.r}.` });
  } catch (error) {
    if (error instanceof z.ZodError) return reply(400, { status: 'rejected', message: error.issues.map((i) => i.message).join(' ') });
    if (error instanceof SyntaxError) return reply(400, { status: 'rejected', message: 'The request was not readable.' });
    if (errorCode(error) === 'body_too_large') return reply(413, { status: 'rejected', message: 'The message is too long.' });
    if (errorCode(error) === 'rate_limited') return reply(429, { status: 'rate_limited', message: errorMessage(error) });
    logError('contact', error);
    return reply(503, { status: 'unavailable', message: 'We could not save your message. Please try again.' });
  }
}
