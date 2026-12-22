import type { Metadata } from 'next';
import { MailCheck } from 'lucide-react';
import { AuthSimpleState, AuthLinks } from '@/components/auth-ui';
import { ResendForm } from '@/components/resend-form';

export const metadata: Metadata = { title: 'Verify your email', robots: { index: false, follow: false } };
export default function VerifyEmailPage() {
  return <AuthSimpleState title="Verify your email" description="You need a verified email before posting, saving or sending enquiries." eyebrow="Email verification">
    <span className="auth-state-icon"><MailCheck size={22} aria-hidden="true" /></span>
    <ResendForm />
    <AuthLinks primary="Return to sign in" primaryHref="/login" secondary="Create an account" secondaryHref="/register" />
  </AuthSimpleState>;
}
