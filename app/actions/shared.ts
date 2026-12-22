import 'server-only';
import { randomUUID } from 'node:crypto';
import { unstable_rethrow } from 'next/navigation';
import { z } from 'zod';
import { errorCode, errorMessage } from '@/lib/errors';
import { asViewer, type Query } from '@/lib/server/db';
import { logError } from '@/lib/server/log';
import { getViewer } from '@/lib/server/session';
import type { ActionState } from '@/components/action-form';

export const fields = (form: FormData) => Object.fromEntries([...form.entries()].filter(([, v]) => typeof v === 'string')) as Record<string, string>;

/** Turns every failure into a truthful message. Success is only what `work` returns after commit. */
export async function run(scope: string, work: () => Promise<ActionState>): Promise<ActionState> {
  try { return await work(); }
  catch (error) {
    unstable_rethrow(error);
    if (error instanceof z.ZodError) return { ok: false, message: error.issues.map((i) => i.message).join(' ') };
    if (errorCode(error) === 'unknown') {
      const id = logError(scope, error);
      return { ok: false, message: `${errorMessage(error)} Reference ${id}.` };
    }
    return { ok: false, message: errorMessage(error) };
  }
}

/** Re-checks the session inside the action (actions are callable directly). */
export async function mutate<T>(work: (query: Query) => Promise<T>) {
  const viewer = await getViewer();
  if (!viewer) throw new Error('ORD:unauthenticated');
  return asViewer({ ...viewer, requestId: randomUUID() }, work);
}
