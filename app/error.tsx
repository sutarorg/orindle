'use client';

import Link from 'next/link';

export default function RouteError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <section className="page-intro system-state-intro"><div className="container page-heading"><span className="eyebrow">SYSTEM STATUS</span><h1>This page could not be displayed</h1><p>We hit an unexpected problem while opening this page.</p><div className="content-panel state-panel system-state-panel"><h2>What you can do</h2><p className="muted">No action or transaction is confirmed by this screen. You can try again or return to the homepage.</p><div className="page-heading-actions"><button className="button button-lime" onClick={() => reset()}>Try this page again</button><Link className="button button-outline" href="/">Go to homepage</Link><Link className="button button-outline" href="/help">Visit Help</Link></div></div></div></section>;
}
