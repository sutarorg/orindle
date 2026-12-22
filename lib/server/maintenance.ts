import 'server-only';
import { supabaseAdmin } from '@/lib/supabase/server';
import { asService } from './db';
import { processOutbox } from './email';
import { logError } from './log';

/** Removes queued storage objects. A failure leaves the row queued for a later, backed-off retry. */
export async function processDeletions(max = 100) {
  const rows = await asService((q) => q<{ path: string }>('select * from private.claim_deletions($1)', [max]));
  if (!rows.length) return 0;
  const paths = rows.map((r) => r.path);
  const { error } = await supabaseAdmin().storage.from('listing-media').remove(paths);
  if (error) { logError('storage-remove', error); return 0; }
  await asService((q) => q('select private.finish_deletions($1)', [paths]));
  return paths.length;
}

/** The scheduled job. Returns null when another run holds the lease. */
export async function runMaintenance() {
  const [lease] = await asService((q) => q<{ ok: boolean }>("select private.begin_run('maintenance') as ok"));
  if (!lease?.ok) return null;
  const [row] = await asService((q) => q<{ n: number }>('select private.expire_listings() as n'));
  const detail = { expired: row!.n, objectsRemoved: await processDeletions(), email: await processOutbox(25) };
  await asService((q) => q("select private.finish_run('maintenance', $1)", [JSON.stringify(detail)]));
  return detail;
}
