import { DashboardShell } from '@/components/dashboard-shell';
import './dashboard.css';
import type { Metadata } from 'next';
export const metadata: Metadata = { title: 'Account dashboard', description: 'Private ORINDLE account workspace preview.', robots: { index: false, follow: false, noarchive: true } };
export default function Layout({ children }: Readonly<{ children: React.ReactNode }>) { return <DashboardShell>{children}</DashboardShell>; }
