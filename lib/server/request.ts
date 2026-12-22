import 'server-only';
import { createHmac } from 'node:crypto';
import { headers } from 'next/headers';
import { asService } from './db';
import { env } from './env';

export const keyedHash = (value: string) => createHmac('sha256', env().appSecret ?? '').update(value).digest('hex').slice(0, 32);

/**
 * Client address, only from a header the hosting edge is known to overwrite. Vercel overwrites
 * x-real-ip; other hosts must name their header in TRUSTED_IP_HEADER. Without one, strict
 * environments ignore client-supplied headers and all callers share one bucket.
 */
export function clientIp(h: Headers) {
  const { trustedIpHeader, appEnv } = env();
  if (trustedIpHeader) return h.get(trustedIpHeader)?.split(',')[0]?.trim() || 'unknown';
  if (appEnv === 'production' || appEnv === 'staging') return 'unknown';
  return h.get('x-real-ip') ?? h.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown';
}

export async function visitor() {
  const h = await headers();
  const ip = clientIp(h);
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
  const { siteUrl, appEnv } = env();
  try {
    const url = new URL(origin);
    if (siteUrl && url.origin === new URL(siteUrl).origin) return true;
    // Previews are served under generated host names; strict environments accept SITE_URL only.
    return appEnv !== 'production' && appEnv !== 'staging' && url.host === request.headers.get('host');
  } catch { return false; }
}
