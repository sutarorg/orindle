'use client';

import { startTransition, useActionState, useId, useState } from 'react';
import Link from 'next/link';
import { AlertCircle, CheckCircle2, ExternalLink, Lock, MapPin, ShieldCheck, User } from 'lucide-react';
import { updateProfile } from '@/app/actions/account';
import { STATES } from '@/lib/locations';

export type ProfileInitialData = {
  username: string;
  display_name: string;
  bio: string;
  state: string;
  city: string;
  phone: string;
  show_call: boolean;
  show_whatsapp: boolean;
  enquiry_email: boolean;
  marketing_consent: boolean;
  memberSinceYear: number | null;
};

function computeInitials(displayName: string, username: string): string {
  const source = displayName.trim() || username.trim().replace(/^@/, '');
  if (!source) return 'OR';
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return `${parts[0]![0] ?? ''}${parts[1]![0] ?? ''}`.toUpperCase();
  return source.slice(0, 2).toUpperCase();
}

export function ProfileEditor({ initial }: { initial: ProfileInitialData }) {
  const [displayName, setDisplayName] = useState(initial.display_name);
  const [username, setUsername] = useState(initial.username);
  const [bio, setBio] = useState(initial.bio);
  const [stateVal, setStateVal] = useState(initial.state);
  const [city, setCity] = useState(initial.city);
  const [phoneVal, setPhoneVal] = useState(initial.phone);
  const [showCall, setShowCall] = useState(initial.show_call);
  const [showWhatsapp, setShowWhatsapp] = useState(initial.show_whatsapp);
  const [enquiryEmail, setEnquiryEmail] = useState(initial.enquiry_email);
  const [marketingConsent, setMarketingConsent] = useState(initial.marketing_consent);

  const [serverState, dispatch, pending] = useActionState(updateProfile, {});
  const formId = useId();

  const initials = computeInitials(displayName, username);
  const locationPreview = [city.trim(), stateVal.trim()].filter(Boolean).join(', ');
  const publicProfileHref = initial.username ? `/seller/${encodeURIComponent(initial.username)}` : null;

  return (
    <div className="profile-workspace-grid">
      {/* Left / Top: Identity & live public preview card */}
      <aside className="acct-card acct-card-accent profile-identity-card" aria-label="Profile summary and public preview">
        <div className="profile-identity-head">
          <span className="acct-avatar acct-avatar-lg" aria-hidden="true">{initials}</span>
          <div style={{ minWidth: 0 }}>
            <span className="acct-badge acct-badge-forest" style={{ marginBottom: 4 }}>Public profile preview</span>
            <h2 className="profile-identity-name">{displayName.trim() || 'Your display name'}</h2>
            <p className="profile-identity-handle">@{(username.trim() || initial.username || 'username').toLowerCase()}</p>
          </div>
        </div>

        <div style={{ display: 'grid', gap: 8 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: 'var(--text-700)' }}>
            <MapPin size={15} aria-hidden="true" style={{ flex: 'none', color: 'var(--forest-850)' }} />
            <span>{locationPreview || 'No location added yet'}</span>
          </div>
          {initial.memberSinceYear && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: 'var(--text-700)' }}>
              <User size={15} aria-hidden="true" style={{ flex: 'none', color: 'var(--forest-850)' }} />
              <span>Member since {initial.memberSinceYear}</span>
            </div>
          )}
          <p className="profile-identity-bio" style={{ color: bio.trim() ? 'var(--text-700)' : 'var(--text-600)' }}>
            {bio.trim() || 'No bio added yet. Tell buyers briefly about yourself as a local buyer or seller.'}
          </p>
        </div>

        <div className="profile-visibility-box">
          <strong style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: 'var(--forest-950)' }}>
            <ShieldCheck size={15} aria-hidden="true" /> What is public vs private
          </strong>
          <ul className="profile-visibility-list">
            <li><strong>Public:</strong> display name, @username, bio, city and state.</li>
            <li><strong>Private:</strong> your sign-in email is never shown publicly.</li>
            <li><strong>Optional contact:</strong> your phone stays hidden unless you enable Call or WhatsApp below.</li>
          </ul>
        </div>

        {publicProfileHref && (
          <Link className="acct-btn acct-btn-outline" href={publicProfileHref}>
            View public profile <ExternalLink size={15} aria-hidden="true" />
          </Link>
        )}
      </aside>

      {/* Right: Structured grouped profile form */}
      <form
        id={formId}
        className="acct-form-stack"
        method="post"
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          if (pending) return;
          const data = new FormData(event.currentTarget);
          startTransition(() => dispatch(data));
        }}
      >
        {serverState.message && (
          <div
            role={serverState.ok ? 'status' : 'alert'}
            className={`acct-alert ${serverState.ok ? 'acct-alert-success' : 'acct-alert-danger'}`}
          >
            {serverState.ok ? <CheckCircle2 size={17} aria-hidden="true" /> : <AlertCircle size={17} aria-hidden="true" />}
            <span>{serverState.message}</span>
          </div>
        )}

        {/* 1. Public profile */}
        <section className="acct-card" aria-labelledby={`${formId}-public-heading`}>
          <div className="acct-card-header">
            <div>
              <h2 id={`${formId}-public-heading`} className="acct-card-title">Public profile</h2>
              <p className="acct-card-desc">Shown on your public ORINDLE seller page alongside your live listings.</p>
            </div>
            <span className="acct-badge acct-badge-forest">Public</span>
          </div>

          <div className="acct-form-stack">
            <div className="acct-fields-2col">
              <div className="acct-field">
                <label htmlFor={`${formId}-display_name`}>Display name</label>
                <input
                  id={`${formId}-display_name`}
                  name="display_name"
                  type="text"
                  required
                  minLength={2}
                  maxLength={60}
                  autoComplete="name"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                />
                <small>Your public name (2–60 characters).</small>
              </div>

              <div className="acct-field">
                <label htmlFor={`${formId}-username`}>Username</label>
                <input
                  id={`${formId}-username`}
                  name="username"
                  type="text"
                  required
                  minLength={3}
                  maxLength={30}
                  autoComplete="username"
                  spellCheck={false}
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                />
                <small>3–30 lowercase letters, numbers or hyphens. Forms your public profile link.</small>
              </div>
            </div>

            <div className="acct-field">
              <div className="acct-field-label-row">
                <label htmlFor={`${formId}-bio`}>About you</label>
                <span className="acct-char-count">{bio.length} / 500</span>
              </div>
              <textarea
                id={`${formId}-bio`}
                name="bio"
                maxLength={500}
                rows={4}
                placeholder="Share a brief introduction for buyers (optional)"
                value={bio}
                onChange={(e) => setBio(e.target.value)}
              />
              <small>Optional public bio visible on your profile and listing pages.</small>
            </div>
          </div>
        </section>

        {/* 2. Location */}
        <section className="acct-card" aria-labelledby={`${formId}-location-heading`}>
          <div className="acct-card-header">
            <div>
              <h2 id={`${formId}-location-heading`} className="acct-card-title">Location</h2>
              <p className="acct-card-desc">Helps local buyers know where you are based.</p>
            </div>
            <span className="acct-badge acct-badge-forest">Public</span>
          </div>

          <div className="acct-fields-2col">
            <div className="acct-field">
              <label htmlFor={`${formId}-state`}>State or union territory</label>
              <select
                id={`${formId}-state`}
                name="state"
                value={stateVal}
                onChange={(e) => setStateVal(e.target.value)}
              >
                <option value="">Select state (optional)</option>
                {STATES.map((st) => (
                  <option key={st} value={st}>{st}</option>
                ))}
              </select>
            </div>

            <div className="acct-field">
              <label htmlFor={`${formId}-city`}>City</label>
              <input
                id={`${formId}-city`}
                name="city"
                type="text"
                maxLength={60}
                autoComplete="address-level2"
                placeholder="e.g. Pune"
                value={city}
                onChange={(e) => setCity(e.target.value)}
              />
            </div>
          </div>
        </section>

        {/* 3. Contact preferences */}
        <section className="acct-card" aria-labelledby={`${formId}-contact-heading`}>
          <div className="acct-card-header">
            <div>
              <h2 id={`${formId}-contact-heading`} className="acct-card-title">Contact preferences</h2>
              <p className="acct-card-desc">Keep your number private by default, or enable direct buyer call and WhatsApp options on your live listings.</p>
            </div>
            <span className="acct-badge acct-badge-neutral">
              <Lock size={12} aria-hidden="true" /> Private unless enabled
            </span>
          </div>

          <div className="acct-form-stack">
            <div className="acct-field">
              <label htmlFor={`${formId}-phone`}>Mobile number</label>
              <input
                id={`${formId}-phone`}
                name="phone"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                maxLength={18}
                placeholder="10-digit Indian mobile number (optional)"
                value={phoneVal}
                onChange={(e) => setPhoneVal(e.target.value)}
              />
              <small>Indian 10-digit mobile number starting with 6–9. Never displayed unless you turn on Call or WhatsApp below.</small>
            </div>

            <label className="acct-toggle-row">
              <input
                type="checkbox"
                name="show_call"
                checked={showCall}
                onChange={(e) => setShowCall(e.target.checked)}
              />
              <span className="acct-toggle-copy">
                <span className="acct-toggle-title">Let buyers call this number</span>
                <span className="acct-toggle-desc">Reveals a Call option on your published listings when you have saved a mobile number.</span>
              </span>
            </label>

            <label className="acct-toggle-row">
              <input
                type="checkbox"
                name="show_whatsapp"
                checked={showWhatsapp}
                onChange={(e) => setShowWhatsapp(e.target.checked)}
              />
              <span className="acct-toggle-copy">
                <span className="acct-toggle-title">Let buyers message this number on WhatsApp</span>
                <span className="acct-toggle-desc">Reveals a WhatsApp contact button on your published listings when you have saved a mobile number.</span>
              </span>
            </label>
          </div>
        </section>

        {/* 4. Enquiry notifications */}
        <section className="acct-card" aria-labelledby={`${formId}-notify-heading`}>
          <div className="acct-card-header">
            <div>
              <h2 id={`${formId}-notify-heading`} className="acct-card-title">Enquiry notifications</h2>
              <p className="acct-card-desc">Control email alerts for buyer enquiries and optional ORINDLE updates.</p>
            </div>
            <span className="acct-badge acct-badge-neutral">
              <Lock size={12} aria-hidden="true" /> Private
            </span>
          </div>

          <div className="acct-form-stack">
            <label className="acct-toggle-row">
              <input
                type="checkbox"
                name="enquiry_email"
                checked={enquiryEmail}
                onChange={(e) => setEnquiryEmail(e.target.checked)}
              />
              <span className="acct-toggle-copy">
                <span className="acct-toggle-title">Email me when I receive an enquiry</span>
                <span className="acct-toggle-desc">Sends buyer enquiry alerts to your private account email address.</span>
              </span>
            </label>

            <label className="acct-toggle-row">
              <input
                type="checkbox"
                name="marketing_consent"
                checked={marketingConsent}
                onChange={(e) => setMarketingConsent(e.target.checked)}
              />
              <span className="acct-toggle-copy">
                <span className="acct-toggle-title">Send me ORINDLE offers and news (optional)</span>
                <span className="acct-toggle-desc">Optional product updates and seller tips. You can change this anytime.</span>
              </span>
            </label>
          </div>
        </section>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 12, flexWrap: 'wrap' }}>
          <button type="submit" disabled={pending} aria-busy={pending} className="acct-btn acct-btn-primary">
            {pending ? 'Saving profile…' : 'Save profile'}
          </button>
        </div>
      </form>
    </div>
  );
}
