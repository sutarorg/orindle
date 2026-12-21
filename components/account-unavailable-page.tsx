import Link from 'next/link';
import { ArrowRight, CircleHelp, LockKeyhole } from 'lucide-react';
import { withReturnPath } from '@/lib/auth';

export function AccountUnavailablePage({
  title,
  description,
  returnPath,
}: {
  title: string;
  description: string;
  returnPath: string;
}) {
  return <>
    <section className="page-intro account-intro">
      <div className="container page-heading">
        <span className="eyebrow">SELLER ACCOUNT</span>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
    </section>
    <section className="page-body">
      <div className="container">
        <section className="content-panel account-unavailable" aria-labelledby="account-unavailable-title">
          <span className="account-unavailable-icon"><LockKeyhole size={22} aria-hidden="true"/></span>
          <h2 id="account-unavailable-title">Account services are unavailable</h2>
          <p>ORINDLE does not have a verified sign-in session or seller data service connected in this version. We cannot load or change private account information here.</p>
          <p className="account-unavailable-note">No account data was read or changed. This is not confirmation that your account has no records.</p>
          <div className="account-unavailable-actions">
            <Link className="button button-outline" href={withReturnPath('/login', returnPath)}>Sign in <ArrowRight size={16} aria-hidden="true"/></Link>
            <Link className="text-link" href="/help"><CircleHelp size={16} aria-hidden="true"/> Visit Help</Link>
          </div>
          <p className="account-auth-note">Authentication is still a frontend preview; submitting sign-in will not send credentials or create a session.</p>
        </section>
      </div>
    </section>
  </>;
}
