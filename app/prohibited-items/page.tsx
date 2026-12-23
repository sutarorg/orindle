import type { Metadata } from 'next';
import { PolicyPage } from '@/components/legal/policy-page';
export const metadata: Metadata = { title: 'Prohibited Items & Listing Rules', description: "Check ORINDLE's prohibited listings policy before posting. See examples of unlawful, counterfeit, stolen, dangerous, misleading and otherwise restricted goods or services.", keywords: ['ORINDLE prohibited items', 'classified ads prohibited items India', 'items not allowed on classifieds', 'marketplace listing rules', 'prohibited goods and services'] };
export default function Page() { return <PolicyPage slug="prohibited-items" />; }
