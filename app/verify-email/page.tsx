import type { Metadata } from 'next';
import { MailCheck } from 'lucide-react';
import { AuthSimpleState, AuthLinks } from '@/components/auth-ui';

export const metadata: Metadata = { title: 'Verify your email', robots: { index: false, follow: false } };
export default function VerifyEmailPage() {
  return <AuthSimpleState title="Check your email" description="Email verification is not connected yet. This page cannot confirm an address or send a verification message." eyebrow="Email verification">
    <span className="auth-state-icon"><MailCheck size={22} aria-hidden="true" /></span>
    <p>No account or email was created by this frontend preview. If you arrived from a verification link, we cannot validate it here. Do not share verification links or codes.</p>
    <AuthLinks primary="Return to sign in" primaryHref="/login" secondary="Create an account" secondaryHref="/register" />
  </AuthSimpleState>;
}
