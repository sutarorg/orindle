import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata, breadcrumbJsonLd } from "@/lib/seo";
import JsonLd from "@/components/JsonLd";
import { Breadcrumbs } from "@/components/ui";

export const metadata: Metadata = pageMetadata({
  title: "Terms of Use",
  description:
    "Terms governing use of Orindle News — site use, intellectual property, editorial information disclaimer, external links, submissions, prohibited conduct and changes.",
  path: "/terms",
});

export default function TermsPage() {
  return (
    <div className="px-4 py-6 md:px-6 md:py-8">
      <Breadcrumbs
        items={[
          { name: "Home", href: "/" },
          { name: "Terms of Use", href: "/terms" },
        ]}
      />

      <header className="border-b border-line pb-6">
        <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-accent">
          Legal
        </p>
        <h1 className="mt-2 text-[28px] font-bold leading-tight tracking-tight text-ink md:text-[36px]">
          Terms of Use
        </h1>
        <p className="mt-3 max-w-[70ch] text-[15px] leading-relaxed text-ink-secondary md:text-[16px]">
          Last updated: 8 December 2026. These terms govern your use of Orindle
          News. Read them — they&apos;re written to be understandable.
        </p>
      </header>

      <div className="mt-6 rounded-[6px] border border-warning/40 bg-warning-soft p-4 text-[14px] leading-relaxed text-warning">
        <strong className="font-semibold">Legal review pending:</strong> these
        terms describe the service honestly but have not yet been reviewed by a
        qualified lawyer, and we deliberately do not state a registered entity,
        jurisdiction or governing law that hasn&apos;t been confirmed by the site
        operator. Those particulars are on the launch checklist and will be added
        before launch — never invented.
      </div>

      <div className="article-body mt-8 max-w-[720px]">
        <h2>1. Acceptance</h2>
        <p>
          By using orindle.com (the &ldquo;Site&rdquo;) you agree to these Terms
          of Use. If you don&apos;t agree, please don&apos;t use the Site. Where
          you hold an advertiser account, your subscription is additionally
          governed by the billing terms shown at checkout and by our{" "}
          <Link href="/advertising-disclosure" className="font-semibold text-accent hover:underline">
            advertising disclosure
          </Link>
          .
        </p>

        <h2>2. The service</h2>
        <p>
          Orindle News is an online publication covering technology, AI and
          business developments. We may add, change or retire features,
          sections or routes at any time. We aim for high availability but do not
          guarantee uninterrupted, error-free operation.
        </p>

        <h2>3. Intellectual property</h2>
        <p>
          Unless stated otherwise, the Site&apos;s original text, design,
          illustrations and branding are owned by or licensed to Orindle and are
          protected by copyright and related laws. You may:
        </p>
        <ul>
          <li>Read, share and link to our articles freely for personal, non-commercial use;</li>
          <li>
            Quote short passages with clear attribution and a link to the original;
          </li>
          <li>
            Not republish full articles wholesale, train models on our corpus at
            scale, or remove attribution — without written permission.
          </li>
        </ul>
        <p>
          Third-party names, marks and linked content remain the property of
          their respective owners.
        </p>

        <h2>4. Editorial information disclaimer</h2>
        <p>
          Our articles are published for general information and education. They
          are not legal, financial, tax, investment or professional advice, and
          no reader-relationship or fiduciary duty is created by reading them.
          Technology changes fast; we correct errors when found (see{" "}
          <Link href="/corrections" className="font-semibold text-accent hover:underline">
            corrections
          </Link>
          ) but do not warrant that every item is complete, current or free of
          error at the moment you read it. Any decisions you make based on our
          content are your own.
        </p>

        <h2>5. External links</h2>
        <p>
          We link to external sites for sources and further reading. We do not
          control their content, availability, security or privacy practices and
          are not responsible for them. A link is not an endorsement.
        </p>

        <h2>6. Accounts</h2>
        <p>
          <em>Applies at launch, when advertiser accounts open.</em> You are
          responsible for keeping your credentials confidential and for activity
          under your account. Provide accurate information, and tell us promptly
          if you suspect unauthorized use. We may suspend accounts that violate
          these terms or create risk for others.
        </p>

        <h2>7. User submissions</h2>
        <p>
          When you contact us — feedback, corrections, enquiries — you confirm
          that your submission is accurate to the best of your knowledge and that
          you have the right to send it. You grant us permission to use it to
          respond and, if it concerns a published story, to investigate and
          correct. We will not use your message for marketing without asking.
        </p>

        <h2>8. Prohibited conduct</h2>
        <ul>
          <li>Scraping, bulk copying or republishing the Site at scale</li>
          <li>Attempting to probe, breach or overload Site security</li>
          <li>Using the Site to distribute malware, spam or unlawful content</li>
          <li>Misrepresenting affiliation with Orindle</li>
          <li>Circumventing access controls or paywall/subscription logic</li>
          <li>Using our name or marks in a way that implies endorsement</li>
        </ul>

        <h2>9. Advertising &amp; subscriptions</h2>
        <p>
          Advertiser memberships are billed at $99 USD per month recurring through
          Dodo Payments until canceled, with a launch cap of 20 active
          memberships. Ads are clearly labeled; advertisers have no influence over
          editorial coverage and no guaranteed impressions, clicks or results.
          Current subscription terms — including renewal and cancellation — are
          shown at checkout and in the advertiser dashboard.{" "}
          <em>
            Detailed refund terms will be confirmed with the operator and
            payment provider before launch.
          </em>
        </p>

        <h2>10. Limitation of liability</h2>
        <p>
          To the maximum extent permitted by applicable law, Orindle and its
          operators shall not be liable for indirect, incidental, special,
          consequential or punitive damages arising from your use of the Site or
          reliance on its content. Nothing in these terms excludes liability that
          cannot lawfully be excluded.{" "}
          <em>
            The specific liability wording is subject to legal review before
            launch and to any consumer protections that apply in your
            jurisdiction.
          </em>
        </p>

        <h2>11. Changes</h2>
        <p>
          We may update these terms; the date at the top changes when we do.
          Material changes will be highlighted on this page. Continued use after
          an update means you accept the revised terms.
        </p>

        <h2>12. Contact</h2>
        <p>
          Questions about these terms:{" "}
          <Link href="/contact" className="font-semibold text-accent hover:underline">
            contact us
          </Link>{" "}
          — we&apos;ll route it appropriately.
        </p>
      </div>

      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Terms of Use", path: "/terms" },
        ])}
      />
    </div>
  );
}
