import type { Metadata } from 'next';
import Link from 'next/link';
import { AuthFrame } from '@/components/auth-ui';
import { AuthForm } from '@/components/auth-form';
import { safeReturnPath, withReturnPath } from '@/lib/auth';

export const metadata: Metadata = { title: 'Forgot password', robots: { index: false, follow: false } };
type Search = Record<string, string | string[] | undefined>;
export default async function ForgotPasswordPage({ searchParams }: { searchParams: Promise<Search> }) {
  const query = await searchParams;
  const next = safeReturnPath(query.next);
  return <AuthFrame title="Reset your password" description="Enter the email address associated with your account to continue." footer={<Link className="auth-text-link" href={withReturnPath('/login', next)}>Back to sign in</Link>}>
    <AuthForm mode="forgot" next={next} />
  </AuthFrame>;
}
