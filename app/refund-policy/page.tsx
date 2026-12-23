import type { Metadata } from 'next';
import { PolicyPage } from '@/components/legal/policy-page';
export const metadata: Metadata = { title: 'Refund & Cancellation Policy', description: "Read ORINDLE's Premium refund and cancellation terms, including monthly billing and future renewal cancellation. Premium checkout is currently closed.", keywords: ['ORINDLE refund policy', 'ORINDLE Premium cancellation', 'Premium subscription refund policy India', '₹499 Premium cancellation', 'seller plan cancellation'] };
export default function Page() { return <PolicyPage slug="refund-policy" />; }
