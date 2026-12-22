import type { NextConfig } from 'next';
import { sellerDashboardRedirects } from './lib/route-migrations';

const strict = ['production', 'staging'].includes(process.env.APP_ENV ?? 'production');

const nextConfig: NextConfig = {
  poweredByHeader: false,
  allowedDevOrigins: ['*.e2b.app'],
  serverExternalPackages: ['pg', 'sharp'],
  // Preview hosts are trusted for Server Actions only when APP_ENV is explicitly non-production.
  experimental: { serverActions: { bodySizeLimit: '100kb', ...(strict ? {} : { allowedOrigins: ['*.e2b.app'] }) } },
  async redirects() {
    return sellerDashboardRedirects;
  },
  async headers() {
    return [{ source: '/:path*', headers: [
      { key: 'X-Content-Type-Options', value: 'nosniff' },
      { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
      { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=()' },
      ...(strict ? [{ key: 'X-Frame-Options', value: 'DENY' }, { key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains' }] : []),
    ] }];
  },
};

export default nextConfig;
