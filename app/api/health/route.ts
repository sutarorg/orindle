import { NextResponse } from 'next/server';
import { asViewer } from '@/lib/server/db';
import { isConfigured } from '@/lib/server/env';
import { logError } from '@/lib/server/log';

export const dynamic = 'force-dynamic';
/** Public readiness: status only. Details are on the staff system-health page. */
export async function GET() {
  let ok = false;
  if (isConfigured()) { try { await asViewer(null, (q) => q('select 1 from public.categories limit 1')); ok = true; } catch (error) { logError('health', error); } }
  return NextResponse.json({ status: ok ? 'ok' : 'unavailable' }, { status: ok ? 200 : 503, headers: { 'Cache-Control': 'no-store' } });
}
