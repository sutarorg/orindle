import assert from 'node:assert/strict';
import { test } from 'node:test';
import sharp from 'sharp';
import { readBody } from '../lib/server/body';
import { readiness } from '../lib/server/env';
import { processPhoto } from '../lib/server/images';
import { clientIp, sameOrigin } from '../lib/server/request';

const withEnv = <T>(vars: Record<string, string | undefined>, work: () => T) => {
  const before = { ...process.env };
  for (const [k, v] of Object.entries(vars)) if (v === undefined) delete process.env[k]; else process.env[k] = v;
  try { return work(); } finally { process.env = before; }
};
const post = (headers: Record<string, string>) => new Request('https://internal.invalid/x', { method: 'POST', headers });

test('production trusts only the configured client-address header and the canonical origin', () => {
  withEnv({ APP_ENV: 'production', SITE_URL: 'https://shop.example', TRUSTED_IP_HEADER: undefined, VERCEL: undefined }, () => {
    assert.equal(clientIp(new Headers({ 'x-forwarded-for': '203.0.113.9', 'x-real-ip': '203.0.113.9' })), 'unknown');
    assert.equal(sameOrigin(post({ origin: 'https://shop.example' })), true);
    assert.equal(sameOrigin(post({ origin: 'https://evil.example', host: 'evil.example' })), false);
    assert.equal(sameOrigin(post({ origin: 'https://evil.example', 'x-forwarded-host': 'evil.example' })), false);
    assert.equal(sameOrigin(post({})), false);
  });
  withEnv({ APP_ENV: 'production', TRUSTED_IP_HEADER: 'x-real-ip' }, () =>
    assert.equal(clientIp(new Headers({ 'x-real-ip': '198.51.100.1', 'x-forwarded-for': '203.0.113.9' })), '198.51.100.1'));
});

test('the body ceiling applies to streamed bytes, not the declared length', async () => {
  const stream = new ReadableStream({ pull(c) { c.enqueue(new Uint8Array(1024)); } });
  const request = new Request('https://x.invalid', { method: 'POST', body: stream, duplex: 'half' } as RequestInit);
  await assert.rejects(readBody(request, 10_000), /body_too_large/);
  assert.equal((await readBody(new Request('https://x.invalid', { method: 'POST', body: 'ok' }), 10)).toString(), 'ok');
});

test('animated images are refused', async () => {
  const frame = (background: string) => sharp({ create: { width: 300, height: 300, channels: 3, background } }).png().toBuffer();
  const animated = await sharp([await frame('#000'), await frame('#fff')], { join: { animated: true } }).webp({ loop: 0 }).toBuffer();
  assert.equal((await sharp(animated).metadata()).pages, 2);
  await assert.rejects(processPhoto(animated), /invalid_image/);
});

test('readiness flags are independent and payments stay off', () => {
  withEnv({ APP_ENV: 'production', SITE_URL: 'http://insecure.example', RESEND_API_KEY: 'x', RESEND_FROM_EMAIL: 'y', CRON_SECRET: 'short', LEGAL_ENTITY_NAME: undefined }, () => {
    const r = readiness();
    assert.deepEqual([r.core, r.emailSending, r.scheduler, r.operatorDetails, r.payments.credentials, r.payments.liveEnabled], [false, true, false, false, false, false]);
  });
});
