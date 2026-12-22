'use client';
import { useActionState } from 'react';
import { enrollFactor, verifyFactor, type EnrollState } from '@/app/actions/security';
import { ActionForm, SubmitButton } from '@/components/action-form';

function Code({ factorId, next }: { factorId: string; next: string }) {
  return <ActionForm action={verifyFactor} hidden={{ factor: factorId, next }}>
    <div className="field"><label htmlFor="mfa-code">Six-digit code</label><input id="mfa-code" name="code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required /></div>
    <SubmitButton>Verify</SubmitButton>
  </ActionForm>;
}

export function MfaPanel({ factorId, next }: { factorId?: string; next: string }) {
  const [setup, enroll, pending] = useActionState<EnrollState, FormData>(enrollFactor, { ok: false, message: '' });
  if (factorId) return <><p>Enter the code from your authenticator app. Lost your device? Ask the account owner to reset your second factor.</p><Code factorId={factorId} next={next} /></>;
  return <>
    <p>Staff accounts must use an authenticator app. Nothing in the staff workspace is available until this is set up.</p>
    {!setup.factorId && <form action={enroll}><button className="button button-primary" disabled={pending}>Set up authenticator</button></form>}
    {setup.message && <p role="status">{setup.message}</p>}
    {setup.factorId && <>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={setup.qr} alt="QR code for your authenticator app" width={200} height={200} />
      <p>Setup key: <code data-testid="mfa-secret" style={{ overflowWrap: 'anywhere' }}>{setup.secret}</code></p>
      <Code factorId={setup.factorId} next={next} />
    </>}
  </>;
}
