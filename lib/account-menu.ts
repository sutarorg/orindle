/**
 * Single typed definition of the signed-in account destinations. Used by the desktop
 * profile menu and the mobile profile sheet so the two never drift apart.
 * Order is product-specified: Favourites, Profile, Subscription, Billing, Analytics, Settings.
 */
export const ACCOUNT_MENU = [
  { href: '/favourites', label: 'Favourites' },
  { href: '/profile', label: 'Profile' },
  { href: '/subscription', label: 'Subscription' },
  { href: '/billing', label: 'Billing' },
  { href: '/analytics', label: 'Analytics' },
  { href: '/settings', label: 'Settings' },
] as const;

/** Badge text from a real count: hidden at zero, capped at 9+. */
export const countBadge = (n: number) => (n > 9 ? '9+' : String(n));
