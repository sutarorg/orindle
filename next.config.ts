import type { NextConfig } from 'next';
import { sellerDashboardRedirects } from './lib/route-migrations';

const nextConfig: NextConfig = {
  poweredByHeader: false,
  allowedDevOrigins: ['*.e2b.app'],
  async redirects() {
    return sellerDashboardRedirects;
  },
};

export default nextConfig;
