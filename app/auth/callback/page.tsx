import type { Metadata } from 'next';
import { AuthSimpleState, AuthLinks } from '@/components/auth-ui';

export const metadata: Metadata = { title: 'Authentication callback', robots: { index: false, follow: false } };
export default function AuthCallbackPage() {
  return <AuthSimpleState title="Sign-in link received" description="ORINDLE cannot complete or validate sign-in links in this frontend-only stage." eyebrow="Secure sign-in">
    <p>No session was created. Do not forward a sign-in link or paste its contents into a message. Return to sign-in, or ask for a new link after authentication is connected.</p>
    <AuthLinks primary="Go to sign in" primaryHref="/login" secondary="Back to ORINDLE home" secondaryHref="/" />
  </AuthSimpleState>;
}
