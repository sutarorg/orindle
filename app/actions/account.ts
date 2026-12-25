'use server';
import { after } from 'next/server';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { listingInput, phone, profileInput, ticketInput, uuid } from '@/lib/validation';
import { asService } from '@/lib/server/db';
import { processOutbox } from '@/lib/server/email';
import { visitor, limit } from '@/lib/server/request';
import { getViewer } from '@/lib/server/session';
import { supabaseServer } from '@/lib/supabase/server';
import { processDeletions } from '@/lib/server/maintenance';
import { logError } from '@/lib/server/log';
import type { ActionState } from '@/components/action-form';
import { fields, mutate, run } from './shared';

const flush = () => after(() => processOutbox().catch((e) => logError('outbox', e)));

export async function saveListing(_: ActionState, form: FormData): Promise<ActionState> {
  return run('save-listing', async () => {
    const data = fields(form);
    const id = data.id ? uuid.parse(data.id) : null;
    const input = listingInput.parse(data);
    const [row] = await mutate((q) => q<{ id: string }>('select public.save_listing($1,$2) as id', [id, JSON.stringify(input)]));
    revalidatePath('/my-listings');
    if (!id) redirect(`/my-listings/${row!.id}/edit?created=1`);
    revalidatePath(`/my-listings/${id}/edit`);
    return { ok: true, message: 'Saved.' };
  });
}

export async function transitionListing(_: ActionState, form: FormData): Promise<ActionState> {
  return run('transition', async () => {
    const data = fields(form);
    const action = z.enum(['submit', 'withdraw', 'pause', 'resume', 'renew', 'sold', 'archive']).parse(data.action);
    const [row] = await mutate((q) => q<{ s: string }>('select public.listing_transition($1,$2) as s', [uuid.parse(data.id), action]));
    revalidatePath('/my-listings');
    revalidatePath(`/my-listings/${data.id}/edit`);
    return { ok: true, message: row?.s === 'pending_review' ? 'Submitted for review. It is not public until approved.' : `Listing is now ${row?.s}.` };
  });
}

export async function changeImage(_: ActionState, form: FormData): Promise<ActionState> {
  return run('image', async () => {
    const data = fields(form);
    const id = uuid.parse(data.image);
    if (data.op === 'cover') await mutate((q) => q('select public.make_cover_image($1)', [id]));
    else {
      // The database queued the objects in the same transaction; this only speeds up removal.
      await mutate((q) => q('select public.remove_listing_image($1)', [id]));
      after(() => processDeletions(10).catch((e) => logError('storage-remove', e)));
    }
    revalidatePath('/my-listings', 'layout');
    return { ok: true, message: data.op === 'cover' ? 'Cover photo updated. A published listing is reviewed again before buyers see the change.' : 'Photo removed. A published listing is reviewed again.' };
  });
}

export async function setFavourite(_: ActionState, form: FormData): Promise<ActionState> {
  return run('favourite', async () => {
    const data = fields(form);
    const on = data.on === 'true';
    await mutate((q) => q('select public.set_favourite($1,$2)', [uuid.parse(data.listing), on]));
    revalidatePath('/favourites');
    return { ok: true, message: on ? 'Saved to your favourites.' : 'Removed from favourites.' };
  });
}

export async function sendEnquiry(_: ActionState, form: FormData): Promise<ActionState> {
  return run('enquiry', async () => {
    const data = fields(form);
    const preference = z.enum(['email', 'phone']).parse(data.preference);
    const message = z.string().trim().min(10, 'Write at least 10 characters.').max(1000).parse(data.message);
    const number = preference === 'phone' ? phone.parse(data.phone ?? '') : null;
    await mutate((q) => q('select public.create_enquiry($1,$2,$3,$4)', [uuid.parse(data.listing), message, preference, number]));
    flush();
    return { ok: true, message: 'Your enquiry was saved and is in the seller’s inbox. Email notification is sent separately.' };
  });
}

export async function updateEnquiry(_: ActionState, form: FormData): Promise<ActionState> {
  return run('enquiry-status', async () => {
    const data = fields(form);
    await mutate((q) => q('select public.set_enquiry_status($1,$2)', [uuid.parse(data.id), data.status]));
    revalidatePath('/enquiries');
    revalidatePath('/', 'layout');
    return { ok: true, message: `Marked ${data.status}.` };
  });
}

export async function reportListing(_: ActionState, form: FormData): Promise<ActionState> {
  return run('report', async () => {
    const data = fields(form);
    const reason = z.enum(['prohibited', 'fraud', 'duplicate', 'wrong_category', 'offensive', 'ip', 'other']).parse(data.reason);
    await mutate((q) => q('select public.report_listing($1,$2,$3)', [uuid.parse(data.listing), reason, (data.details ?? '').slice(0, 1000)]));
    return { ok: true, message: 'Report received. Our team will review it.' };
  });
}

export type ContactResult = ActionState & { phone?: string; call?: boolean; whatsapp?: boolean };
export async function revealContact(_: ContactResult, form: FormData): Promise<ContactResult> {
  return run('reveal', async () => {
    const listing = uuid.parse(fields(form).listing);
    const { visitorHash, bot } = await visitor();
    if (bot) return { ok: false, message: 'Contact details are not available to automated clients.' };
    const [row] = await asService((q) => q<{ phone: string; show_call: boolean; show_whatsapp: boolean }>('select * from private.reveal_contact($1,$2)', [listing, visitorHash]));
    if (!row) return { ok: false, message: 'This seller has not shared a phone number. Use the enquiry form.' };
    return { ok: true, message: 'Contact the seller directly. Never send advance payments to unknown people.', phone: row.phone, call: row.show_call, whatsapp: row.show_whatsapp } as ContactResult;
  }) as Promise<ContactResult>;
}

export async function updateProfile(_: ActionState, form: FormData): Promise<ActionState> {
  return run('profile', async () => {
    const data = fields(form);
    const on = (name: string) => data[name] === 'on';
    const input = profileInput.parse({ ...data, phone: data.phone ?? '', show_call: on('show_call'), show_whatsapp: on('show_whatsapp'), enquiry_email: on('enquiry_email'), marketing_consent: on('marketing_consent') });
    await mutate((q) => q('select public.update_profile($1)', [JSON.stringify(input)]));
    revalidatePath('/profile');
    return { ok: true, message: 'Profile saved.' };
  });
}

export async function deactivateAccount(_: ActionState, form: FormData): Promise<ActionState> {
  return run('deactivate', async () => {
    if (fields(form).confirm !== 'DEACTIVATE') return { ok: false, message: 'Type DEACTIVATE to confirm.' };
    await mutate((q) => q('select public.deactivate_account()'));
    await (await supabaseServer()).auth.signOut();
    redirect('/');
  });
}

export async function requestPrivacy(_: ActionState, form: FormData): Promise<ActionState> {
  return run('privacy', async () => {
    const viewer = await getViewer();
    if (!viewer?.verified) throw new Error('ORD:unauthenticated');
    const data = fields(form);
    const what = z.enum(['correction', 'deletion']).parse(data.request);
    const input = ticketInput.parse({ kind: 'privacy', name: viewer.email.split('@')[0], email: viewer.email, subject: `Account data ${what} request`, message: data.message || `I request ${what} of my account data.` });
    const { ipHash } = await visitor();
    await limit(`ticket:ip:${ipHash}`, 10, 3600);
    const [row] = await asService((q) => q<{ r: string }>('select private.submit_ticket($1,$2,$3,$4,$5,$6) as r', [input.kind, viewer.id, input.name, input.email, input.subject, input.message]));
    flush();
    return { ok: true, message: `Request recorded. Reference ${row!.r}.` };
  });
}
