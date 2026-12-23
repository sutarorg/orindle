import type { Metadata } from 'next';
import { PolicyPage } from '@/components/legal/policy-page';
export const metadata: Metadata = { title: 'Community Guidelines', description: "Understand ORINDLE's rules for honest listings, respectful communication, personal privacy and safer interactions between buyers and sellers.", keywords: ['ORINDLE community guidelines', 'online marketplace rules', 'classifieds posting guidelines', 'respectful buyer seller communication', 'marketplace listing standards'] };
export default function Page() { return <PolicyPage slug="community-guidelines" />; }
