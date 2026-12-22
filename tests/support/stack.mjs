// TEST ONLY. Embedded PostgreSQL + fake providers + the built app (`npm run build` first).
import { spawn } from 'node:child_process';
import pg from 'pg';
import { startDatabase } from './pg.mjs';
import { startFakeServices } from './fake-services.mjs';

export async function startStack({ appPort = 3100 } = {}) {
  const database = await startDatabase(54330);
  // The app connects as the least-privilege login, as production should; tests keep the owner URL.
  const owner = new pg.Client(database.url);
  await owner.connect();
  await owner.query("alter role orindle_app login password 'test-only-app'");
  await owner.end();
  const appUrl = new URL(database.url);
  appUrl.username = 'orindle_app'; appUrl.password = 'test-only-app';
  const fake = await startFakeServices(database.url);
  const base = `http://localhost:${appPort}`;
  const app = spawn('node_modules/.bin/next', ['start', '-p', String(appPort)], {
    env: { ...process.env, APP_ENV: 'test', SITE_URL: base, DATABASE_URL: appUrl.href, SUPABASE_URL: fake.url,
      SUPABASE_PUBLISHABLE_KEY: 'test-publishable-key', SUPABASE_SERVICE_ROLE_KEY: 'test-service-key', APP_SECRET: 'test-only-secret-'.repeat(3),
      CRON_SECRET: 'test-only-cron-'.repeat(3), RESEND_API_KEY: 'test', RESEND_FROM_EMAIL: 'ORINDLE <test@example.test>', RESEND_API_URL: fake.url },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  let log = '';
  app.stdout.on('data', (d) => (log += d)); app.stderr.on('data', (d) => (log += d));
  for (let i = 0; ; i++) {
    try { if ((await fetch(`${base}/api/health`)).ok) break; } catch {}
    if (i > 100) throw new Error(`App did not become healthy:\n${log}`);
    await new Promise((r) => setTimeout(r, 300));
  }
  return { base, fake, databaseUrl: database.url, log: () => log, stop: async () => {
    // The app must be gone before PostgreSQL stops, or its dropped connections surface as errors.
    const exited = new Promise((resolve) => app.once('exit', resolve));
    app.kill('SIGTERM');
    await Promise.race([exited, new Promise((resolve) => setTimeout(() => { app.kill('SIGKILL'); resolve(); }, 5000))]);
    await fake.stop();
    await database.stop();
  } };
}
