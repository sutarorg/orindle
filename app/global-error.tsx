'use client';

import Link from 'next/link';
export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <html lang="en-IN"><head><meta name="robots" content="noindex,nofollow" /></head><body><main id="main" className="global-error-page"><section className="global-error-card" aria-labelledby="global-error-title"><span className="eyebrow">ORINDLE · SYSTEM STATUS</span><h1 id="global-error-title">Something went wrong</h1><p>We couldn’t complete this page. No action or transaction is confirmed by this error screen.</p><div className="global-error-actions"><button className="button button-lime" onClick={() => reset()}>Try this page again</button><Link className="button button-outline" href="/">Go to homepage</Link></div><Link className="text-link" href="/help">Visit Help</Link></section></main></body></html>;
}
