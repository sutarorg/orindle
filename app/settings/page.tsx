import type { Metadata } from 'next';
import Link from 'next/link';
import { Download, Lock, LogOut, ShieldCheck, Trash2 } from 'lucide-react';
import { AccountShell } from '@/components/page-shell';
import { ActionForm, SubmitButton } from '@/components/action-form';
import {
  DeactivateAccountPanel,
  EmailChangePanel,
  PasswordChangePanel,
  PrivacyRequestPanel,
  ProfileVisibilityShortcut,
  SettingsAnchorNav,
} from '@/components/account/settings-panels';
import { acceptPolicy } from '@/app/actions/security';
import { signOut } from '@/app/actions/auth';
import { requireViewer } from '@/lib/server/session';
import { asViewer } from '@/lib/server/db';

export const metadata: Metadata = { title: 'Settings', robots: { index: false, follow: false } };

async function signOutAction() {
  'use server';
  await signOut();
}

export default async function SettingsPage() {
  const viewer = await requireViewer('/settings');
  const [consent] = await asViewer(viewer, (q) =>
    q<{ current_version: string; accepted: boolean }>(
      'select current_version, accepted from public.my_consent_state()'
    )
  );

  const hasPendingNotice = Boolean(consent?.current_version && !consent.accepted);

  return (
    <AccountShell
      current="/settings"
      title="Settings"
      description="Manage your sign-in security, personal data, privacy requests and account session."
      meta={
        <span className="acct-badge acct-badge-neutral">
          Signed in as <strong className="settings-identity-email" style={{ marginLeft: 4 }}>{viewer.email}</strong>
        </span>
      }
    >
      {/* Quick section overview */}
      <SettingsAnchorNav />

      {/* Pending legal notice if approved policy version has not been accepted yet */}
      {hasPendingNotice && consent && (
        <section className="acct-card acct-card-accent" aria-labelledby="legal-notice-heading">
          <div className="acct-card-header">
            <div>
              <h2 id="legal-notice-heading" className="acct-card-title">Terms &amp; privacy notice update</h2>
              <p className="acct-card-desc">
                Version {consent.current_version} is published. Review and accept the current notice to keep your account in good standing.
              </p>
            </div>
            <span className="acct-badge acct-badge-warn">Action required</span>
          </div>
          <ActionForm action={acceptPolicy} hidden={{ version: consent.current_version }} className="acct-form-stack">
            <label className="acct-toggle-row">
              <input type="checkbox" name="consent" required />
              <span className="acct-toggle-copy">
                <span className="acct-toggle-title">I agree to the updated terms and privacy notice</span>
                <span className="acct-toggle-desc">
                  Read our <Link href="/terms" style={{ textDecoration: 'underline' }}>Terms</Link> and{' '}
                  <Link href="/privacy" style={{ textDecoration: 'underline' }}>Privacy Policy</Link>.
                </span>
              </span>
            </label>
            <div>
              <SubmitButton className="acct-btn acct-btn-primary">Accept updated notice</SubmitButton>
            </div>
          </ActionForm>
        </section>
      )}

      {/* Profile visibility shortcut — avoids duplicating full profile form */}
      <ProfileVisibilityShortcut />

      {/* Account & Security */}
      <section id="security" className="acct-card" aria-labelledby="settings-security-heading" style={{ scrollMarginTop: 96 }}>
        <div className="acct-card-header">
          <div>
            <h2 id="settings-security-heading" className="acct-card-title" style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
              <Lock size={18} aria-hidden="true" /> Account &amp; security
            </h2>
            <p className="acct-card-desc">Keep your sign-in email and password up to date. Your email is never shown publicly on ORINDLE.</p>
          </div>
        </div>

        <div className="settings-two-col">
          <EmailChangePanel />
          <PasswordChangePanel />
        </div>
      </section>

      {/* Privacy & your data */}
      <section id="privacy-data" className="acct-card" aria-labelledby="settings-privacy-heading" style={{ scrollMarginTop: 96 }}>
        <div className="acct-card-header">
          <div>
            <h2 id="settings-privacy-heading" className="acct-card-title" style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
              <ShieldCheck size={18} aria-hidden="true" /> Privacy &amp; your data
            </h2>
            <p className="acct-card-desc">Download a copy of your account data, request corrections or deletion, and review ORINDLE policy notices.</p>
          </div>
        </div>

        <div className="acct-form-stack">
          <div className="settings-export-row">
            <div>
              <strong style={{ display: 'block', fontSize: 14.5, color: 'var(--forest-950)' }}>Export your account data</strong>
              <span className="acct-card-desc">Download your profile, listings, favourites and enquiries in JSON format.</span>
            </div>
            <a className="acct-btn acct-btn-outline acct-btn-sm" href="/api/account/export">
              <Download size={15} aria-hidden="true" /> Download my data (JSON)
            </a>
          </div>

          <PrivacyRequestPanel />

          <div className="settings-policy-links">
            <span style={{ color: 'var(--text-600)' }}>Legal &amp; notices:</span>
            <Link href="/terms">Terms of use</Link>
            <Link href="/privacy">Privacy policy</Link>
            <Link href="/cookies">Cookie notice</Link>
            <Link href="/refund-policy">Refund &amp; cancellation policy</Link>
          </div>
        </div>
      </section>

      {/* Standalone session sign-out — never nested inside another form */}
      <section id="session" className="acct-card acct-card-compact" aria-labelledby="settings-session-heading" style={{ scrollMarginTop: 96 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 14, flexWrap: 'wrap' }}>
          <div>
            <h2 id="settings-session-heading" className="acct-card-title" style={{ fontSize: 17 }}>Session</h2>
            <p className="acct-card-desc">Sign out of your ORINDLE account on this device.</p>
          </div>
          <form action={signOutAction} method="post">
            <button type="submit" className="acct-btn acct-btn-outline">
              <LogOut size={16} aria-hidden="true" /> Sign out
            </button>
          </form>
        </div>
      </section>

      {/* Separated Danger Zone */}
      <section id="danger-zone" className="acct-card acct-card-danger" aria-labelledby="settings-danger-heading" style={{ scrollMarginTop: 96 }}>
        <div className="acct-card-header">
          <div>
            <h2 id="settings-danger-heading" className="acct-card-title" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, color: '#8c231e' }}>
              <Trash2 size={18} aria-hidden="true" /> Danger zone — deactivate account
            </h2>
            <p className="acct-card-desc">
              Deactivating pauses your listings and hides contact information without permanently deleting data. Permanent data deletion can be requested above under Privacy &amp; your data.
            </p>
          </div>
        </div>

        <DeactivateAccountPanel />
      </section>
    </AccountShell>
  );
}
