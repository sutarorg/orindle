import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'ORINDLE — Buy. Sell. Simplified.',
    short_name: 'ORINDLE',
    description: 'Discover local classifieds and buy and sell directly with ORINDLE.',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    background_color: '#f8faf8',
    theme_color: '#063b2d',
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  };
}
