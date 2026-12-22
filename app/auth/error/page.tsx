import type { Metadata } from 'next';
import { AuthSimpleState, AuthLinks } from '@/components/auth-ui';

export const metadata: Metadata = { title: 'Account access unavailable', robots: { index: false, follow: false } };

type Search = Record<string, string | string[] | undefined>;
type State = { title: string; description: string; detail: string };
const states: Record<string, State> = {
  signed_out: { title: 'Sign in to continue', description: 'This action may require an authenticated account.', detail: 'Sign in with your verified email and password.' },
  expired: { title: 'This link or session may have expired', description: 'We could not confirm the current authentication state.', detail: 'Return to sign in or request a new link.' },
  revoked: { title: 'This session can no longer be confirmed', description: 'Your session is no longer valid.', detail: 'Sign in again. If you believe access was changed unexpectedly, contact support through the Help Centre.' },
  permission: { title: 'Account access is required', description: 'This action may be available only after sign-in.', detail: 'ORINDLE cannot check account status or permissions here. No role or eligibility decision is made in the browser.' },
  unavailable: { title: 'Account access is unavailable', description: 'Account services cannot be reached.', detail: 'No sign-in, recovery or verification was completed. Please try again later.' },
};
export default async function AuthErrorPage({ searchParams }: { searchParams: Promise<Search> }) {
  const query = await searchParams;
  const reason = typeof query.reason === 'string' && Object.hasOwn(states, query.reason) ? query.reason : 'unavailable';
  const state = states[reason];
  return <AuthSimpleState title={state.title} description={state.description} eyebrow="Account status">
    <p>{state.detail}</p>
    <AuthLinks primary="Return to sign in" primaryHref="/login" secondary="Visit the Help Centre" secondaryHref="/help" />
  </AuthSimpleState>;
}
