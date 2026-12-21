export interface RouteRedirect {
  source: string;
  destination: string;
  permanent: true;
}

/** Legacy seller-only paths. Kept separate from /admin and the public route tree. */
export const sellerDashboardRedirects: RouteRedirect[] = [
  { source: '/dashboard/listings/new', destination: '/post-ad', permanent: true },
  { source: '/dashboard/listings/:id/edit', destination: '/my-listings/:id/edit', permanent: true },
  { source: '/dashboard/listings/:id', destination: '/my-listings?listingId=:id', permanent: true },
  { source: '/dashboard/listings', destination: '/my-listings', permanent: true },
  { source: '/dashboard/favourites', destination: '/favourites', permanent: true },
  { source: '/dashboard/enquiries', destination: '/enquiries', permanent: true },
  { source: '/dashboard/subscription', destination: '/subscription', permanent: true },
  { source: '/dashboard/billing', destination: '/billing', permanent: true },
  { source: '/dashboard/profile', destination: '/profile', permanent: true },
  { source: '/dashboard/settings', destination: '/settings', permanent: true },
  { source: '/dashboard/analytics', destination: '/analytics', permanent: true },
  { source: '/dashboard/notifications', destination: '/settings', permanent: true },
  { source: '/dashboard/support', destination: '/help', permanent: true },
  { source: '/dashboard', destination: '/', permanent: true },
  { source: '/dashboard/:path*', destination: '/', permanent: true },
];
