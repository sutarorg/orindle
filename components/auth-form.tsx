'use client';

import { useRef, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

type AuthMode = 'login' | 'register' | 'forgot' | 'reset';

const unavailableCopy: Record<AuthMode, string> = {
  login: 'Sign-in is not connected yet. No credentials were sent.',
  register: 'Account creation is not connected yet. No account was created and no email was sent.',
  forgot: 'Password recovery is not connected yet. No email was sent. For privacy, this page does not check whether an account exists.',
  reset: 'Password updates are not connected yet. Your password was not changed.',
};

export function AuthForm({ mode }: { mode: AuthMode }) {
  const formRef = useRef<HTMLFormElement>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [formError, setFormError] = useState('');
  const [status, setStatus] = useState('');
  const isRecovery = mode === 'forgot';
  const isReset = mode === 'reset';
  const isLogin = mode === 'login';
  const needsPassword = !isRecovery;
  const passwordLabel = isReset ? 'New password' : 'Password';

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError('');
    setStatus('');
    if (!formRef.current?.reportValidity()) return;
    if ((mode === 'register' || isReset) && password !== confirmation) {
      setFormError('The passwords do not match. Check both fields and try again.');
      document.getElementById('auth-confirm-password')?.focus();
      return;
    }
    setStatus(unavailableCopy[mode]);
  }

  return <form ref={formRef} className="auth-form" onSubmit={submit} noValidate>
    {(isLogin || mode === 'register' || isRecovery) && <div className="auth-field">
      <label htmlFor="auth-email">Email address</label>
      <input id="auth-email" name="email" type="email" autoComplete="email" inputMode="email" autoCapitalize="none" spellCheck={false} required value={email} onChange={(event) => setEmail(event.target.value)} aria-describedby="auth-email-hint" />
      <p className="auth-field-hint" id="auth-email-hint">Use an address you can access.</p>
    </div>}
    {needsPassword && <div className="auth-field">
      <label htmlFor="auth-password">{passwordLabel}</label>
      <div className="auth-password-wrap">
        <input id="auth-password" name={isReset ? 'new-password' : 'password'} type={showPassword ? 'text' : 'password'} autoComplete={isLogin ? 'current-password' : 'new-password'} required value={password} onChange={(event) => setPassword(event.target.value)} />
        <button className="auth-reveal" type="button" onClick={() => setShowPassword((visible) => !visible)} aria-label={showPassword ? 'Hide password' : 'Show password'} aria-pressed={showPassword}>{showPassword ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}</button>
      </div>
    </div>}
    {(mode === 'register' || isReset) && <div className="auth-field">
      <label htmlFor="auth-confirm-password">Confirm {isReset ? 'new ' : ''}password</label>
      <div className="auth-password-wrap">
        <input id="auth-confirm-password" name="confirm-password" type={showConfirmation ? 'text' : 'password'} autoComplete="new-password" required value={confirmation} onChange={(event) => setConfirmation(event.target.value)} aria-invalid={Boolean(formError)} aria-describedby={formError ? 'auth-form-error' : undefined} />
        <button className="auth-reveal" type="button" onClick={() => setShowConfirmation((visible) => !visible)} aria-label={showConfirmation ? 'Hide confirmation password' : 'Show confirmation password'} aria-pressed={showConfirmation}>{showConfirmation ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}</button>
      </div>
    </div>}
    {formError && <p className="auth-message auth-message-error" id="auth-form-error" role="alert">{formError}</p>}
    <button className="button button-lime auth-submit" type="submit">{isLogin ? 'Sign in' : mode === 'register' ? 'Create account' : isRecovery ? 'Continue' : 'Save new password'}</button>
    <p className="auth-message auth-message-info" role="status" aria-live="polite" aria-atomic="true">{status}</p>
  </form>;
}
