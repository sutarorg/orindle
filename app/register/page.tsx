import type { Metadata } from 'next';
import Link from 'next/link';
import { AuthFrame } from '@/components/auth-ui';
import { AuthForm } from '@/components/auth-form';
import { safeReturnPath, withReturnPath } from '@/lib/auth';

export const metadata: Metadata = { title: 'Create an account', robots: { index: false, follow: false } };
type Search = Record<string, string | string[] | undefined>;
export default async function RegisterPage({ searchParams }: { searchParams: Promise<Search> }) {
  const query = await searchParams;
  const next = safeReturnPath(query.next);
  return <AuthFrame title="Create your account" description="A single account can help you manage your ORINDLE activity." footer={<p className="auth-secondary-link">Already have an account? <Link href={withReturnPath('/login', next)}> Sign in</Link></p>}>
    <AuthForm mode="register" next={next} />
  </AuthFrame>;
}
