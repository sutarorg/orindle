'use client';
import { useState } from 'react';
import Link from 'next/link';
import { Eye, EyeOff } from 'lucide-react';
import { ActionForm, SubmitButton } from './action-form';
import { register, requestPasswordReset, signIn, updatePassword } from '@/app/actions/auth';

type AuthMode = 'login' | 'register' | 'forgot' | 'reset';
const ACTIONS = { login: signIn, register, forgot: requestPasswordReset, reset: updatePassword };

function PasswordField({ id, name, label, autoComplete, hint }: { id: string; name: string; label: string; autoComplete: string; hint?: string }) {
  const [show, setShow] = useState(false);
  return <div className="auth-field">
    <label htmlFor={id}>{label}</label>
    <div className="auth-password-wrap">
      <input id={id} name={name} type={show ? 'text' : 'password'} autoComplete={autoComplete} required aria-describedby={hint ? `${id}-hint` : undefined} />
      <button className="auth-reveal" type="button" onClick={() => setShow((v) => !v)} aria-label={`${show ? 'Hide' : 'Show'} ${label.toLowerCase()}`} aria-pressed={show}>{show ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}</button>
    </div>
    {hint && <p className="auth-field-hint" id={`${id}-hint`}>{hint}</p>}
  </div>;
}

export function AuthForm({ mode, next = '/' }: { mode: AuthMode; next?: string }) {
  const isNew = mode === 'register' || mode === 'reset';
  return <ActionForm action={ACTIONS[mode]} className="auth-form" hidden={{ next }}>
    {mode === 'register' && <div className="auth-field"><label htmlFor="auth-name">Your name</label><input id="auth-name" name="name" autoComplete="name" maxLength={60} required /></div>}
    {mode !== 'reset' && <div className="auth-field"><label htmlFor="auth-email">Email address</label><input id="auth-email" name="email" type="email" autoComplete="email" autoCapitalize="none" spellCheck={false} required /></div>}
    {mode !== 'forgot' && <PasswordField id="auth-password" name="password" label={mode === 'reset' ? 'New password' : 'Password'} autoComplete={isNew ? 'new-password' : 'current-password'} hint={isNew ? 'At least 10 characters.' : undefined} />}
    {isNew && <PasswordField id="auth-confirm" name="confirm" label="Confirm password" autoComplete="new-password" />}
    {mode === 'register' && <label className="check"><input type="checkbox" name="consent" required /> <span>I have read the <Link href="/terms">Terms</Link> and <Link href="/privacy">Privacy notice</Link>.</span></label>}
    <SubmitButton className="button button-lime auth-submit">{{ login: 'Sign in', register: 'Create account', forgot: 'Send reset link', reset: 'Save new password' }[mode]}</SubmitButton>
  </ActionForm>;
}
