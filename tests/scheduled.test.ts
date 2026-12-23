import assert from 'node:assert/strict';
import { test } from 'node:test';
import { maybeRunScheduledWork } from '../lib/server/scheduled';

const withEnv = async <T>(vars: Record<string, string | undefined>, work: () => Promise<T>) => {
  const before = { ...process.env };
  for (const [k, v] of Object.entries(vars)) if (v === undefined) delete process.env[k]; else process.env[k] = v;
  try { return await work(); } finally { process.env = before; }
};

const configured = {
  APP_ENV: 'development',
  SUPABASE_URL: 'https://example.supabase.co',
  SUPABASE_PUBLISHABLE_KEY: 'pk',
  SUPABASE_SERVICE_ROLE_KEY: 'sk',
  DATABASE_URL: 'postgresql://x',
  SITE_URL: 'https://example.test',
  APP_SECRET: 'a'.repeat(40),
  NEXT_PHASE: undefined,
};

test('the request-driven worker never runs while unconfigured or during a build', async () => {
  let attempts = 0;
  const attempt = async () => { attempts++; };
  await withEnv({ ...configured, SUPABASE_URL: undefined }, async () => {
    assert.equal(await maybeRunScheduledWork({ attempt }), false);
  });
  await withEnv({ ...configured, NEXT_PHASE: 'phase-production-build' }, async () => {
    assert.equal(await maybeRunScheduledWork({ attempt, now: () => Date.now() + 3_600_000 }), false, 'the build-phase guard wins even when the cooldown has expired');
  });
  assert.equal(attempts, 0);
});

test('attempts are spaced by the cooldown and failures are swallowed', async () => {
  const base = Date.now();
  let attempts = 0;
  const attempt = async () => { attempts++; };
  await withEnv(configured, async () => {
    assert.equal(await maybeRunScheduledWork({ attempt, now: () => base }), true, 'first request after the window attempts the work');
    assert.equal(await maybeRunScheduledWork({ attempt, now: () => base + 60_000 }), false, 'a minute later the cooldown still holds');
    assert.equal(await maybeRunScheduledWork({ attempt, now: () => base + 5 * 60_000 }), true, 'five minutes later it attempts again');
    assert.equal(attempts, 2);
    assert.equal(await maybeRunScheduledWork({ attempt: async () => { throw new Error('boom'); }, now: () => base + 10 * 60_000 }), false, 'a broken worker never propagates into the page');
    assert.equal(await maybeRunScheduledWork({ attempt, now: () => base + 10 * 60_000 + 1 }), false, 'a failed attempt still consumes the cooldown');
  });
});
