'use client';
import { ActionForm, SubmitButton } from './action-form';
import { resendVerification } from '@/app/actions/auth';

export function ResendForm() {
  return <ActionForm action={resendVerification} className="auth-form">
    <div className="auth-field"><label htmlFor="resend-email">Email address</label><input id="resend-email" name="email" type="email" autoComplete="email" required /></div>
    <SubmitButton className="button button-outline auth-submit">Send a new verification link</SubmitButton>
  </ActionForm>;
}
