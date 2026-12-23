import type { Metadata } from 'next';
import { PolicyPage } from '@/components/legal/policy-page';
export const metadata: Metadata = { title: 'Terms of Service', description: 'Read the terms for ORINDLE accounts, listings, user responsibilities and direct buyer–seller transactions on the classifieds marketplace.', keywords: ['ORINDLE terms of service', 'ORINDLE marketplace terms', 'classifieds platform terms India', 'buyer seller responsibilities', 'online classifieds terms'] };
export default function Page() { return <PolicyPage slug="terms" />; }
