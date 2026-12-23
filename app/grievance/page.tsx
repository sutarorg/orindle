import type { Metadata } from 'next';
import { PolicyPage } from '@/components/legal/policy-page';
export const metadata: Metadata = { title: 'Grievance Redressal & Complaints', description: 'Find out how to raise a marketplace grievance with ORINDLE, what details to submit, how reference numbers work and where grievance officer details are published.', keywords: ['ORINDLE grievance redressal', 'ORINDLE grievance officer', 'marketplace complaint process India', 'ORINDLE complaint contact', 'classifieds grievance process'] };
export default function Page() { return <PolicyPage slug="grievance" />; }
