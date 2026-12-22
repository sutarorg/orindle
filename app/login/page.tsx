import type { Metadata } from 'next';
import Link from 'next/link';
import { AuthFrame } from '@/components/auth-ui';
import { AuthForm } from '@/components/auth-form';
import { safeReturnPath, withReturnPath } from '@/lib/auth';

export const metadata: Metadata = { title: 'Sign in', robots: { index: false, follow: false } };

type Search = Record<string, string | string[] | undefined>;
export default async function LoginPage({ searchParams }: { searchParams: Promise<Search> }) {
  const query = await searchParams;
  const next = safeReturnPath(query.next);
  return <AuthFrame title="Welcome back" description="Sign in to continue to your ORINDLE account." footer={<div className="auth-link-stack"><Link className="auth-text-link" href={withReturnPath('/forgot-password', next)}>Forgot your password?</Link><p className="auth-secondary-link">New to ORINDLE? <Link href={withReturnPath('/register', next)}> Create an account</Link></p></div>}>
    <AuthForm mode="login" next={next} />
    <p className="auth-secondary-link"><Link href="/verify-email">Need a new verification link?</Link></p>
  </AuthFrame>;
}
