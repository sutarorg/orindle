import 'server-only';
import { isConfigured } from './env';
import { logError } from './log';
import { runMaintenance } from './maintenance';
import { runReconciliation } from './reconcile';

/**
 * Same work as `/api/cron/outbox`, callable from request rendering so the site keeps its
 * 5-minute cadence on hosts whose free tier only allows a daily cron (Vercel Hobby).
 * Two guards keep it cheap and safe: an in-process cooldown and the existing `begin_run`
 * lease inside each job (which also refuses a second run while one is in progress).
 * Deliberately no `worker_runs` read here: `orindle_worker` has no table SELECT by design
 * (H-01), so a raw query would fail with 42501 and silently disable the whole path.
 */
const COOLDOWN_MS = 5 * 60_000;
let lastAttemptAt = 0;

export type ScheduledAttempt = () => Promise<unknown>;

const defaultAttempt: ScheduledAttempt = async () => {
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
