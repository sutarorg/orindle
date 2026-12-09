import type { Metadata } from "next";
import Link from "next/link";
import { SITE } from "@/lib/content";
import { pageMetadata, breadcrumbJsonLd } from "@/lib/seo";
import JsonLd from "@/components/JsonLd";
import { Breadcrumbs } from "@/components/ui";

export const metadata: Metadata = pageMetadata({
  title: "Privacy Policy",
  description:
    "How Orindle News handles contact-form details, account data, billing references, advertising storage, analytics choices, retention, processors and your rights.",
  path: "/privacy",
});

export default function PrivacyPage() {
  return (
    <div className="px-4 py-6 md:px-6 md:py-8">
      <Breadcrumbs
        items={[
          { name: "Home", href: "/" },
          { name: "Privacy Policy", href: "/privacy" },
        ]}
      />

      <header className="border-b border-line pb-6">
        <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-accent">
          Legal
        </p>
        <h1 className="mt-2 text-[28px] font-bold leading-tight tracking-tight text-ink md:text-[36px]">
          Privacy Policy
        </h1>
        <p className="mt-3 max-w-[70ch] text-[15px] leading-relaxed text-ink-secondary md:text-[16px]">
          Last updated: 8 December 2026. This policy describes what Orindle News
          collects, why, and the choices you have — in plain language.
        </p>
      </header>

      <div className="mt-6 rounded-[6px] border border-warning/40 bg-warning-soft p-4 text-[14px] leading-relaxed text-warning">
        <strong className="font-semibold">About this policy:</strong> certain
        services described here (accounts, advertising storage, analytics) activate
        only when enabled at launch. Sections that are not yet active say so. This
        policy has not been reviewed by a lawyer yet — qualified legal review is a
        launch prerequisite, and we will not claim compliance certifications we
        haven&apos;t obtained.
      </div>

      <div className="article-body mt-8 max-w-[720px]">
        <h2>Who we are</h2>
        <p>
          Orindle News (&ldquo;Orindle&rdquo;, &ldquo;we&rdquo;) is an online
          publication at https://orindle.com covering technology, AI and business.
          For privacy questions, contact{" "}
          <a
            href={`mailto:${SITE.contactEmailPublic}`}
            className="font-semibold text-accent hover:underline"
          >
            {SITE.contactEmailPublic}
          </a>
          . Registered business entity details, where legally required, will be
          published on this page once confirmed by the site operator — we do not
          invent them.
        </p>

        <h2>What we collect</h2>
        <h3>Contact form</h3>
        <p>
          When you send a message, we receive your name, email address, chosen
          reason, message text and any website you typed (used only as a spam
          trap). These details are used solely to respond to you. They are not
          added to marketing lists. <em>Status: the form interface is live; email
          delivery connects at launch.</em>
        </p>

        <h3>Accounts &amp; authentication</h3>
        <p>
          <em>Status: activates at launch.</em> Advertiser accounts store your
          email address, name and authentication records maintained by our
          authentication provider (Supabase). Passwords are stored as salted
          hashes — we never see or store them in plain text.
        </p>

        <h3>Billing</h3>
        <p>
          <em>Status: activates at launch.</em> The $99/month advertising
          membership is billed by Dodo Payments. We receive billing status,
          subscription state and limited payment references — we do not store your
          full card number on Orindle systems.
        </p>

        <h3>Advertising storage</h3>
        <p>
          <em>Status: activates at launch.</em> Ad delivery uses a first-party,
          rotating session identifier to rotate creatives and limit frequency. It
          is not tied to your identity across sites and is not sold.
        </p>

        <h3>Analytics</h3>
        <p>
          Orindle measures readership with its own first-party counts stored in our
          own database: page and article views, reading engagement and advertising
          delivery events. No third-party analytics product is installed, no
          cross-site profile is built, and the counts are not sold. Ad delivery uses
          a per-page random key and a per-tab session key so a campaign is not
          repeated on one page and frequency can be capped; neither key identifies
          you. See the{" "}
          <Link href="/cookies" className="font-semibold text-accent hover:underline">
            Cookie Notice
          </Link>
          .
        </p>

        <h3>Server logs</h3>
        <p>
          Our hosting provider (Vercel) processes standard request logs — IP
          address, user agent, timestamps, requested URL — for security,
          abuse-prevention and debugging. These are operational records, not
          marketing profiles.
        </p>

        <h2>Why we process it (lawful bases)</h2>
        <ul>
          <li><strong>Responding to you</strong> — your consent by writing to us.</li>
          <li><strong>Delivering accounts and billing</strong> — performance of a contract.</li>
          <li><strong>Security, spam and abuse prevention</strong> — legitimate interests.</li>
          <li><strong>Analytics &amp; advertising measurement</strong> — consent where required, legitimate interests where not.</li>
        </ul>

        <h2>Who we share it with</h2>
        <ul>
          <li><strong>Supabase</strong> — database, authentication and file storage (launch).</li>
          <li><strong>Vercel</strong> — hosting and delivery of this site.</li>
          <li><strong>Dodo Payments</strong> — subscription billing (launch).</li>
          <li><strong>No email or analytics vendor</strong> — contact messages are stored in our own database, and measurement is first-party.</li>
        </ul>
        <p>
          We do not sell personal data. We share it only with processors who need
          it to provide these services, under their own terms.
        </p>

        <h2>International transfers</h2>
        <p>
          These providers operate internationally, so your data may be processed
          outside your country — including in regions with different data
          protection rules. We rely on the providers&apos; contractual safeguards
          where transfers occur. <em>
          A transfer-impact assessment is on the launch checklist; we will not
          claim adequacy findings that don&apos;t exist.
          </em>
        </p>

        <h2>Retention</h2>
        <ul>
          <li>Contact messages: up to 24 months, then deleted or anonymised.</li>
          <li>Account records: for the life of the account, then within 30 days of deletion, subject to legal holds.</li>
          <li>Billing references: as required by tax and accounting rules.</li>
          <li>Server logs: short operational windows set by the host (typically ≤ 30 days).</li>
          <li>Ad session identifiers: session lifetime only.</li>
        </ul>

        <h2>Your rights</h2>
        <p>
          Depending on where you live, you may have rights to access, correct,
          delete, restrict or export your personal data, and to object to certain
          processing. To exercise any of them, email{" "}
          <a
            href={`mailto:${SITE.contactEmailPublic}`}
            className="font-semibold text-accent hover:underline"
          >
            {SITE.contactEmailPublic}
          </a>{" "}
          with the subject &ldquo;Privacy request&rdquo;. We respond within the
          period your local law requires. You may also complain to your local
          supervisory authority.
        </p>

        <h2>Children</h2>
        <p>
          Orindle is written for a general professional audience and is not
          directed at children under 13 (or the higher age required in your
          jurisdiction). We do not knowingly collect children&apos;s data; if you
          believe we have, contact us and we will delete it.
        </p>

        <h2>Changes to this policy</h2>
        <p>
          When what we collect changes — for example when analytics or accounts
          go live — this page is updated first, and the date at the top changes.
          Material changes will be called out on this page.
        </p>

        <h2>Contact</h2>
        <p>
          Privacy questions, requests and complaints:{" "}
          <Link href="/contact" className="font-semibold text-accent hover:underline">
            contact form
          </Link>{" "}
          or{" "}
          <a
            href={`mailto:${SITE.contactEmailPublic}`}
            className="font-semibold text-accent hover:underline"
          >
            {SITE.contactEmailPublic}
          </a>
          .
        </p>
      </div>

      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Privacy Policy", path: "/privacy" },
        ])}
      />
    </div>
  );
}
