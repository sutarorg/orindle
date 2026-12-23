import 'server-only';
import { isConfigured } from './env';
import { asService } from './db';
import { logError } from './log';
import { runMaintenance } from './maintenance';
import { runReconciliation } from './reconcile';

/**
 * Same work as `/api/cron/outbox`, callable from request rendering so the site keeps its
 * 5-minute cadence on hosts whose free tier only allows a daily cron (Vercel Hobby).
 * Three guards keep it cheap and safe: an in-process cooldown, a `worker_runs` freshness
 * check (cross-instance spacing), and the existing `begin_run` lease inside each job.
 */
const COOLDOWN_MS = 5 * 60_000;
let lastAttemptAt = 0;

export type ScheduledAttempt = () => Promise<unknown>;

const defaultAttempt: ScheduledAttempt = async () => {
  // Another instance may have run recently; skip instead of stacking a duplicate run.
  const [row] = await asService((q) => q<{ last_started_at: Date | null }>("select last_started_at from public.worker_runs where job = 'maintenance'"));
  if (row?.last_started_at && Date.now() - new Date(row.last_started_at).getTime() < COOLDOWN_MS) return { skipped: 'recent' };
  const maintenance = await runMaintenance();
  const reconciliation = await runReconciliation();
  return { maintenance, reconciliation };
};

/**
 * Runs the scheduled worker at most once per cooldown window per instance, never during a
 * build, and never when the app is unconfigured. Returns whether an attempt was made.
 * Errors are logged and swallowed: this piggybacks on user requests and must never break a page.
 */
export async function maybeRunScheduledWork(options: { attempt?: ScheduledAttempt; now?: () => number } = {}): Promise<boolean> {
  if (process.env.NEXT_PHASE === 'phase-production-build') return false;
  if (!isConfigured()) return false;
  const now = (options.now ?? Date.now)();
  if (now - lastAttemptAt < COOLDOWN_MS) return false;
  lastAttemptAt = now;
  try {
    await (options.attempt ?? defaultAttempt)();
    return true;
  } catch (error) {
    logError('scheduled-work', error);
    return false;
  }
}
