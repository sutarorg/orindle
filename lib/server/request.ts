import 'server-only';
import { createHmac } from 'node:crypto';
import { headers } from 'next/headers';
import { asService } from './db';
import { env } from './env';

export const keyedHash = (value: string) => createHmac('sha256', env().appSecret ?? '').update(value).digest('hex').slice(0, 32);

/** Trusts the hosting proxy's forwarding headers. Verify this for the chosen host. */
export async function visitor() {
  const h = await headers();
  const ip = h.get('x-real-ip') ?? h.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown';
  const ua = h.get('user-agent') ?? '';
  return { ipHash: keyedHash(ip), visitorHash: keyedHash(`${ip}|${ua}`), bot: !ua || /bot|crawl|spider|slurp|preview|curl|wget/i.test(ua) };
}

/** Shared, database-backed limiter; works across serverless instances. */
export async function limit(key: string, max: number, seconds: number) {
  const rows = await asService((q) => q<{ ok: boolean }>('select private.hit_rate_limit($1,$2,$3) as ok', [key, max, seconds]));
  if (!rows[0]?.ok) throw new Error('ORD:rate_limited');
}

/** CSRF check for cookie-authenticated route handlers (Server Actions have their own). */
export function sameOrigin(request: Request) {
  const origin = request.headers.get('origin');
  if (!origin) return false;
  const host = request.headers.get('x-forwarded-host') ?? request.headers.get('host');
  try { return new URL(origin).host === host || origin === env().siteUrl; } catch { return false; }
}
