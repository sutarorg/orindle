import type { Metadata } from 'next';
import './admin.css';

export const metadata: Metadata = {
  title: { default: 'Staff operations | ORINDLE', template: '%s | ORINDLE Operations' },
  description: 'Private staff operations frontend preview. Access and operational data are not connected.',
  robots: { index: false, follow: false, noarchive: true, nosnippet: true },
};

export default function AdminLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
