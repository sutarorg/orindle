'use client';

import { usePathname } from 'next/navigation';
import { Footer, Header } from '@/components/site';

export function SiteChrome({ signedIn }: { signedIn: boolean }) {
  const pathname = usePathname() || '/';
  const isAuthUtility = /^\/(login|register|forgot-password|reset-password|verify-email)$/.test(pathname) || pathname.startsWith('/auth/');
  if (isAuthUtility || pathname.startsWith('/dashboard') || pathname.startsWith('/admin')) return null;
  return <Header signedIn={signedIn} />;
}

export function SiteFooter({ legal }: { legal: { name?: string; address?: string } }) {
  const pathname = usePathname() || '/';
  const isAuthUtility = /^\/(login|register|forgot-password|reset-password|verify-email)$/.test(pathname) || pathname.startsWith('/auth/');
  if (isAuthUtility || pathname.startsWith('/dashboard') || pathname.startsWith('/admin')) return null;
  return <Footer legal={legal} />;
}
