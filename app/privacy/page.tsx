import type { Metadata } from 'next';
import { PolicyPage } from '@/components/legal/policy-page';
export const metadata: Metadata = { title: 'Privacy Policy', description: 'Review what personal data ORINDLE handles for accounts, profiles, listings and enquiries, why it is used, and how to submit a privacy request.', keywords: ['ORINDLE privacy policy', 'ORINDLE data policy', 'classifieds website privacy policy', 'account data and listing privacy', 'ORINDLE privacy request'] };
export default function Page() { return <PolicyPage slug="privacy" />; }
