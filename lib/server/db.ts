import 'server-only';
import { Pool, type PoolClient, type QueryResultRow } from 'pg';
import { env } from './env';

export type DbIdentity = { id: string; aal?: string; requestId?: string };
export type Query = <T extends QueryResultRow = QueryResultRow>(sql: string, params?: unknown[]) => Promise<T[]>;

const globalPool = globalThis as unknown as { orindlePool?: Pool };
function pool() {
  const url = env().databaseUrl;
  if (!url) throw new Error('ORD:unavailable');
  return (globalPool.orindlePool ??= new Pool({ connectionString: url, max: 5, connectionTimeoutMillis: 5000, statement_timeout: 10000 }));
}

async function transaction<T>(setup: (client: PoolClient) => Promise<void>, work: (query: Query) => Promise<T>): Promise<T> {
  const client = await pool().connect();
  try {
    await client.query('begin');
    await setup(client);
    const result = await work(async (sql, params) => (await client.query(sql, params as unknown[])).rows);
    await client.query('commit');
    return result;
  } catch (error) {
    await client.query('rollback').catch(() => {});
    throw error;
  } finally {
    client.release();
  }
}

/**
 * Runs as the `authenticated` or `anon` role so row level security applies.
 * `identity` must come from a session verified by the auth server, never from request data.
 */
export function asViewer<T>(identity: DbIdentity | null, work: (query: Query) => Promise<T>) {
  return transaction(async (client) => {
    await client.query(identity ? 'set local role authenticated' : 'set local role anon');
    await client.query("select set_config('request.jwt.claims', $1, true), set_config('app.request_id', $2, true)", [
      identity ? JSON.stringify({ sub: identity.id, role: 'authenticated', aal: identity.aal ?? 'aal1' }) : '{}',
      identity?.requestId ?? '',
    ]);
  }, work);
}

/**
 * Server-owned operations (webhooks, outbox, rate limits, contact reveal). Runs as `orindle_worker`,
 * which has no table access and can execute only the functions granted to it. If the role cannot be
 * assumed the transaction fails; it never falls back to the connection's own privileges.
 */
export const asService = <T>(work: (query: Query) => Promise<T>) =>
  transaction(async (client) => { await client.query('set local role orindle_worker'); }, work);

export async function closePool() {
  await globalPool.orindlePool?.end();
  globalPool.orindlePool = undefined;
}
