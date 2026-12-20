import type { Metadata } from 'next';
import Link from 'next/link';
import { AuthFrame } from '@/components/auth-ui';
import { AuthForm } from '@/components/auth-form';

export const metadata: Metadata = { title: 'Choose a new password', robots: { index: false, follow: false } };
export default function ResetPasswordPage() {
  return <AuthFrame title="Choose a new password" description="Enter and confirm a new password to finish account recovery." eyebrow="Password recovery" footer={<Link className="auth-text-link" href="/login">Return to sign in</Link>}>
    <AuthForm mode="reset" />
  </AuthFrame>;
}
