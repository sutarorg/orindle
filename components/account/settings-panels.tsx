'use client';

import { startTransition, useActionState, useEffect, useId, useRef, useState } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Download,
  ExternalLink,
  Lock,
  LogOut,
  Shield,
  Trash2,
  User,
} from 'lucide-react';
import { deactivateAccount, requestPrivacy } from '@/app/actions/account';
import { updatePassword } from '@/app/actions/auth';
import { changeEmail } from '@/app/actions/security';
import type { ActionState } from '@/components/action-form';

function StatusMessage({ state }: { state: ActionState }) {
  if (!state?.message) return null;
  return (
    <div
      role={state.ok ? 'status' : 'alert'}
      className={`acct-alert ${state.ok ? 'acct-alert-success' : 'acct-alert-danger'}`}
    >
      {state.ok ? <CheckCircle2 size={16} aria-hidden="true" /> : <AlertCircle size={16} aria-hidden="true" />}
      <span>{state.message}</span>
    </div>
  );
}

export function EmailChangePanel() {
  const [state, dispatch, pending] = useActionState(changeEmail, {});
  const id = useId();

  return (
    <form
      className="settings-subcard"
      method="post"
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        if (pending) return;
        const data = new FormData(event.currentTarget);
        startTransition(() => dispatch(data));
      }}
    >
      <div>
        <h3 className="acct-card-title" style={{ fontSize: 16 }}>Change email address</h3>
        <p className="acct-card-desc">Requires your current password. A confirmation link is sent to the new address.</p>
      </div>

      <div className="acct-field">
        <label htmlFor={`${id}-email`}>New email address</label>
        <input
          id={`${id}-email`}
          name="email"
          type="email"
          autoComplete="email"
          required
          maxLength={254}
          placeholder="name@example.com"
        />
      </div>

      <div className="acct-field">
        <label htmlFor={`${id}-password`}>Current password</label>
        <input
          id={`${id}-password`}
          name="password"
          type="password"
          autoComplete="current-password"
          required
          maxLength={72}
        />
        <small>Used only to confirm this account change.</small>
      </div>

      <StatusMessage state={state} />

      <div>
        <button type="submit" disabled={pending} aria-busy={pending} className="acct-btn acct-btn-forest">
          {pending ? 'Sending confirmation…' : 'Change email'}
        </button>
      </div>
    </form>
  );
}

export function PasswordChangePanel() {
  const [state, dispatch, pending] = useActionState<ActionState, FormData>(updatePassword, {});
  const formRef = useRef<HTMLFormElement>(null);
  const id = useId();

  useEffect(() => {
    if (state.ok) formRef.current?.reset();
  }, [state.ok]);

  return (
    <form
      ref={formRef}
      className="settings-subcard"
      method="post"
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        if (pending) return;
        const data = new FormData(event.currentTarget);
        startTransition(() => dispatch(data));
      }}
    >
      <div>
        <h3 className="acct-card-title" style={{ fontSize: 16 }}>Update password</h3>
        <p className="acct-card-desc">Use at least 10 characters. Other active sessions are signed out automatically.</p>
      </div>

      <div className="acct-field">
        <label htmlFor={`${id}-password`}>New password</label>
        <input
          id={`${id}-password`}
          name="password"
          type="password"
          autoComplete="new-password"
          required
          minLength={10}
          maxLength={72}
        />
        <small>Minimum 10 characters.</small>
      </div>

      <div className="acct-field">
        <label htmlFor={`${id}-confirm`}>Confirm new password</label>
        <input
          id={`${id}-confirm`}
          name="confirm"
          type="password"
          autoComplete="new-password"
          required
          minLength={10}
          maxLength={72}
        />
      </div>

      <StatusMessage state={state} />

      <div>
        <button type="submit" disabled={pending} aria-busy={pending} className="acct-btn acct-btn-forest">
          {pending ? 'Updating password…' : 'Change password'}
        </button>
      </div>
    </form>
  );
}

export function PrivacyRequestPanel() {
  const [state, dispatch, pending] = useActionState<ActionState, FormData>(requestPrivacy, {});
  const formRef = useRef<HTMLFormElement>(null);
  const id = useId();

  useEffect(() => {
    if (state.ok) formRef.current?.reset();
  }, [state.ok]);

  return (
    <form
      ref={formRef}
      className="settings-subcard"
      method="post"
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        if (pending) return;
        const data = new FormData(event.currentTarget);
        startTransition(() => dispatch(data));
      }}
    >
      <div>
        <h3 className="acct-card-title" style={{ fontSize: 16 }}>Request data correction or deletion</h3>
        <p className="acct-card-desc">Submits a verified privacy request and gives you a tracking reference number.</p>
      </div>

      <div className="acct-field">
        <label htmlFor={`${id}-request`}>Request type</label>
        <select id={`${id}-request`} name="request" defaultValue="correction">
          <option value="correction">Correct my account or listing data</option>
          <option value="deletion">Request account and personal data deletion</option>
        </select>
      </div>

      <div className="acct-field">
        <label htmlFor={`${id}-message`}>Details (optional)</label>
        <textarea
          id={`${id}-message`}
          name="message"
          rows={3}
          maxLength={4000}
          placeholder="Describe what information you would like corrected or deleted."
        />
      </div>

      <StatusMessage state={state} />

      <div>
        <button type="submit" disabled={pending} aria-busy={pending} className="acct-btn acct-btn-outline">
          {pending ? 'Submitting request…' : 'Send request'}
        </button>
      </div>
    </form>
  );
}

export function DeactivateAccountPanel() {
  const [confirmText, setConfirmText] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [state, dispatch, pending] = useActionState(deactivateAccount, {});
  const triggerRef = useRef<HTMLButtonElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const id = useId();
  const titleId = useId();
  const descId = useId();

  const matches = confirmText === 'DEACTIVATE';

  useEffect(() => {
    if (!dialogOpen) return;
    cancelRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !pending) {
        setDialogOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [dialogOpen, pending]);

  function confirmDeactivation() {
    if (!matches || pending) return;
    const data = new FormData();
    data.set('confirm', 'DEACTIVATE');
    setDialogOpen(false);
    startTransition(() => dispatch(data));
  }

  return (
    <div className="acct-form-stack">
      <div className="acct-alert acct-alert-warn">
        <AlertTriangle size={17} aria-hidden="true" />
        <div>
          <strong>What happens if you deactivate your account:</strong>
          <ul style={{ margin: '6px 0 0', paddingLeft: 18, display: 'grid', gap: 3 }}>
            <li>Your live listings are paused and pending reviews return to drafts.</li>
            <li>Your public profile contact details are hidden from buyers.</li>
            <li>You will be signed out immediately.</li>
            <li>To reactivate your account later, you will need to <Link href="/contact">contact support</Link>.</li>
          </ul>
        </div>
      </div>

      <div className="acct-field" style={{ maxWidth: 340 }}>
        <label htmlFor={`${id}-confirm`}>Type DEACTIVATE to confirm</label>
        <input
          id={`${id}-confirm`}
          name="confirm_display"
          type="text"
          autoComplete="off"
          spellCheck={false}
          placeholder="DEACTIVATE"
          value={confirmText}
          onChange={(e) => setConfirmText(e.target.value)}
        />
        <small>Exact uppercase confirmation required.</small>
      </div>

      <StatusMessage state={state} />

      <div>
        <button
          ref={triggerRef}
          type="button"
          disabled={!matches || pending}
          className="acct-btn acct-btn-danger"
          onClick={() => setDialogOpen(true)}
        >
          <Trash2 size={16} aria-hidden="true" /> {pending ? 'Deactivating…' : 'Deactivate my account'}
        </button>
      </div>

      {dialogOpen && (
        <div
          className="acct-dialog-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget && !pending) {
              setDialogOpen(false);
              triggerRef.current?.focus();
            }
          }}
        >
          <div
            className="acct-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            aria-describedby={descId}
          >
            <h2 id={titleId} className="acct-dialog-title">Confirm account deactivation</h2>
            <p id={descId} className="acct-dialog-body">
              Are you sure you want to deactivate your ORINDLE account? Your live listings will be paused, contact details will be hidden, and you will be signed out.
            </p>
            <div className="acct-dialog-actions">
              <button
                ref={cancelRef}
                type="button"
                disabled={pending}
                className="acct-btn acct-btn-outline"
                onClick={() => {
                  setDialogOpen(false);
                  triggerRef.current?.focus();
                }}
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={pending}
                className="acct-btn acct-btn-danger-solid"
                onClick={confirmDeactivation}
              >
                {pending ? 'Deactivating…' : 'Confirm deactivation'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function SettingsAnchorNav() {
  return (
    <nav className="settings-anchor-nav" aria-label="Settings sections">
      <a className="settings-anchor-link" href="#security">
        <Shield size={15} aria-hidden="true" /> Security
      </a>
      <a className="settings-anchor-link" href="#privacy-data">
        <Download size={15} aria-hidden="true" /> Privacy &amp; data
      </a>
      <a className="settings-anchor-link" href="#session">
        <LogOut size={15} aria-hidden="true" /> Session
      </a>
      <a className="settings-anchor-link" href="#danger-zone">
        <Trash2 size={15} aria-hidden="true" /> Danger zone
      </a>
    </nav>
  );
}

export function ProfileVisibilityShortcut() {
  return (
    <section className="acct-card acct-card-compact" aria-labelledby="settings-profile-shortcut">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 14, flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
          <span className="acct-avatar acct-avatar-sm" aria-hidden="true"><User size={18} /></span>
          <div>
            <h2 id="settings-profile-shortcut" className="acct-card-title" style={{ fontSize: 16 }}>
              Public profile &amp; contact visibility
            </h2>
            <p className="acct-card-desc">
              Manage your display name, bio, location, phone call/WhatsApp visibility and enquiry alerts on your Profile page.
            </p>
          </div>
        </div>
        <Link className="acct-btn acct-btn-outline acct-btn-sm" href="/profile">
          Edit profile and contact visibility <ExternalLink size={14} aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}

export function SecurityHeaderIcon() {
  return <Lock size={18} aria-hidden="true" />;
}
