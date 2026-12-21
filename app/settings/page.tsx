import type { Metadata } from 'next';
import { AccountUnavailablePage } from '@/components/account-unavailable-page';
export const metadata: Metadata = { title: 'Settings', robots: { index: false, follow: false } };
export default function SettingsPage() { return <AccountUnavailablePage title="Settings" description="Account, security and notification preferences require a verified session and approved settings service." returnPath="/settings"/>; }
