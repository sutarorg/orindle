// TEST ONLY. Real PostgreSQL (from the embedded-postgres npm package) in a temp directory.
import EmbeddedPostgres from 'embedded-postgres';
import pg from 'pg';
import { readFileSync, readdirSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** Boot a throwaway cluster. CI runners occasionally fail the very first initdb/bind
 *  under parallel test-file load, so the boot phase gets one retry with a fresh
 *  directory; bootstrap SQL and migrations are NOT retried — a real schema error
 *  must fail loudly on the first attempt. */
async function boot(port) {
  let lastError;
  for (let attempt = 1; attempt <= 2; attempt += 1) {
    const dir = mkdtempSync(join(tmpdir(), 'orindle-pg-'));
    const server = new EmbeddedPostgres({ databaseDir: dir, user: 'postgres', password: 'postgres', port, persistent: false, onLog: () => {}, onError: () => {} });
    try {
      await server.initialise();
      await server.start();
      return { server, dir };
    } catch (error) {
      lastError = error;
      try { await server.stop(); } catch { /* already stopped */ }
      try { rmSync(dir, { recursive: true, force: true }); } catch { /* best effort */ }
      if (attempt < 2) await sleep(2000);
    }
  }
  throw lastError;
}

export async function startDatabase(port = 54329) {
  const { server, dir } = await boot(port);
  await server.createDatabase('orindle');
  const url = `postgresql://postgres:postgres@127.0.0.1:${port}/orindle`;
  const client = new pg.Client(url);
  await client.connect();
  await client.query(readFileSync(join(root, 'tests/support/supabase-bootstrap.sql'), 'utf8'));
  const migrations = join(root, 'supabase/migrations');
  for (const file of readdirSync(migrations).sort()) {
    try { await client.query(readFileSync(join(migrations, file), 'utf8')); }
    catch (error) { throw new Error(`${file}: ${error.message} (at ${error.position ?? error.where ?? '?'})`); }
  }
  await client.end();
  return { url, stop: async () => { await server.stop(); rmSync(dir, { recursive: true, force: true }); } };
}
