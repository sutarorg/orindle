import { NextResponse } from 'next/server';
import { asViewer } from '@/lib/server/db';
import { getViewer } from '@/lib/server/session';
import { limit } from '@/lib/server/request';
import { logError } from '@/lib/server/log';

/** The signed-in user's own records, read through row level security. */
export async function GET() {
  const viewer = await getViewer();
  if (!viewer) return NextResponse.json({ message: 'Sign in to continue.' }, { status: 401 });
  try {
    await limit(`export:${viewer.id}`, 5, 3600);
    const data = await asViewer(viewer, async (q) => {
      const own = (table: string, column: string) => q(`select * from public.${table} where ${column} = $1`, [viewer.id]);
      return {
        email: viewer.email,
        profile: await own('profiles', 'id'), contact: await own('private_contacts', 'user_id'), consents: await own('consents', 'user_id'),
        listings: await q('select id, slug, title, description, category_slug, price_type, price_paise, condition, state, city, locality, pin_code, status, created_at from public.listings where owner_id = $1', [viewer.id]),
        favourites: await own('favourites', 'user_id'), enquiriesSent: await own('enquiries', 'buyer_id'),
        enquiriesReceived: await q('select listing_title, message, status, created_at from public.enquiries where seller_id = $1', [viewer.id]),
        reports: await own('listing_reports', 'reporter_id'), supportRequests: await own('support_tickets', 'user_id'),
        subscriptions: await own('subscriptions', 'user_id'), payments: await own('payment_ledger', 'user_id'),
      };
    });
    return new NextResponse(JSON.stringify(data, null, 2), { headers: { 'Content-Type': 'application/json', 'Content-Disposition': 'attachment; filename="orindle-my-data.json"', 'Cache-Control': 'no-store' } });
  } catch (error) { logError('export', error); return NextResponse.json({ message: 'The export could not be created. Try again later.' }, { status: 503 }); }
}
