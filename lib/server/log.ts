import 'server-only';
import { randomUUID } from 'node:crypto';

/** Logs codes and correlation ids only: no messages, payloads, emails, phones or tokens. */
export function logError(scope: string, error: unknown) {
  const id = randomUUID().slice(0, 8);
  const e = error as { code?: unknown; name?: string; message?: string };
  const domain = /ORD:[a-z_0-9]+/.exec(e?.message ?? '')?.[0];
  console.error(JSON.stringify({ level: 'error', scope, id, name: e?.name, code: typeof e?.code === 'string' ? e.code : undefined, domain }));
  return id;
}
