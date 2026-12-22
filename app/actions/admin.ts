'use server';
import { revalidatePath } from 'next/cache';
import { after } from 'next/server';
import { z } from 'zod';
import { uuid } from '@/lib/validation';
import { processOutbox } from '@/lib/server/email';
import type { ActionState } from '@/components/action-form';
import { supabaseAdmin } from '@/lib/supabase/server';
import { processDeletions } from '@/lib/server/maintenance';
import { logError } from '@/lib/server/log';
import { fields, mutate, run } from './shared';

/** Capability checks and audit writes happen inside each SQL function. */
export async function adminAction(_: ActionState, form: FormData): Promise<ActionState> {
  return run('admin', async () => {
    const d = fields(form);
    const reason = (d.reason ?? '').slice(0, 4000);
    const calls: Record<string, () => [string, unknown[]]> = {
      moderate: () => ['select public.admin_moderate($1,$2,$3,$4)', [uuid.parse(d.id), d.decision, reason, z.coerce.number().int().parse(d.version)]],
      report: () => ['select public.admin_resolve_report($1,$2,$3)', [uuid.parse(d.id), d.decision, reason]],
      user: () => ['select public.admin_set_user_status($1,$2,$3,$4)', [uuid.parse(d.id), d.decision, reason, d.until ? new Date(d.until).toISOString() : null]],
      ticket: () => ['select public.admin_update_ticket($1,$2,$3,$4)', [uuid.parse(d.id), d.status, reason, d.reply === 'on']],
      category: () => ['select public.admin_upsert_category($1,$2,$3,$4)', [z.string().regex(/^[a-z0-9-]{2,40}$/).parse(d.slug), z.string().trim().min(2).max(40).parse(d.name), d.active === 'on', reason]],
      setting: () => ['select public.admin_set_setting($1,$2,$3)', [d.key, d.value ? z.coerce.number().int().parse(d.value) : null, reason]],
      email: () => ['select public.admin_retry_email($1,$2)', [uuid.parse(d.id), reason]],
      hold: () => ['select public.admin_set_legal_hold($1,$2,$3)', [uuid.parse(d.id), d.decision === 'place', reason]],
      erase: () => {
        if (d.confirm !== 'ERASE') throw new Error('ORD:invalid_value');
        return ['select public.admin_erase_account($1,$2)', [uuid.parse(d.id), reason]];
      },
      featured: () => ['select public.admin_set_featured($1,$2,$3)', [uuid.parse(d.id), z.coerce.number().int().min(0).max(90).parse(d.days), reason]],
    };
    const call = calls[d.op ?? ''];
    if (!call) throw new Error('ORD:invalid_transition');
    const [sql, params] = call();
    await mutate((q) => q(sql, params));
    if (d.op === 'erase') {
      // Soft delete removes the sign-in identity while keeping ledger and audit references valid.
      const { error } = await supabaseAdmin().auth.admin.deleteUser(String(params[0]), true);
      after(() => processDeletions(100).catch((e) => logError('storage-remove', e)));
      if (error) {
        logError('erase-auth', error);
        return { ok: false, message: 'Profile data was erased, but the sign-in record could not be removed. Run the erasure again.' };
      }
    }
    revalidatePath('/admin', 'layout');
    after(() => processOutbox().catch(() => {}));
    return { ok: true, message: 'Done and recorded in the audit log.' };
  });
}
