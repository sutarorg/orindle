import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { MfaPanel } from '@/components/mfa-panel';
import { safeReturnPath } from '@/lib/auth';
import { requireViewer } from '@/lib/server/session';
import { supabaseServer } from '@/lib/supabase/server';

export const metadata: Metadata = { title: 'Two-step verification', robots: { index: false, follow: false } };

export default async function MfaPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const viewer = await requireViewer('/mfa');
  const next = safeReturnPath((await searchParams).next ?? '/admin');
  if (viewer.aal === 'aal2') redirect(next);
  const { data, error } = await (await supabaseServer()).auth.mfa.listFactors();
  return <>
    <section className="page-intro"><div className="container page-heading"><span className="eyebrow">Account security</span><h1>Two-step verification</h1></div></section>
    <section className="page-body"><div className="container"><div className="content-panel">
      {error ? <p role="alert">Your security settings could not be read. Reload to try again.</p>
        : <MfaPanel next={next} factorId={data.totp[0]?.id} />}
    </div></div></section>
  </>;
}
