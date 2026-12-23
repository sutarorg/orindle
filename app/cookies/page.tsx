import type { Metadata } from 'next';
import { PolicyPage } from '@/components/legal/policy-page';
export const metadata: Metadata = { title: 'Cookie Policy', description: "Learn about ORINDLE's essential sign-in and security cookies, how they support account access, and what happens if you block or delete them.", keywords: ['ORINDLE cookie policy', 'essential cookies policy', 'sign-in cookies', 'website security cookies', 'ORINDLE cookies'] };
export default function Page() { return <PolicyPage slug="cookies" />; }
