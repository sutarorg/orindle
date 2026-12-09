import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata, breadcrumbJsonLd } from "@/lib/seo";
import JsonLd from "@/components/JsonLd";
import { Breadcrumbs } from "@/components/ui";

export const metadata: Metadata = pageMetadata({
  title: "Cookie Notice",
  description:
    "What storage Orindle News uses — necessary session storage, analytics and advertising storage when enabled, and how to change your choices.",
  path: "/cookies",
});

export default function CookiesPage() {
  return (
    <div className="px-4 py-6 md:px-6 md:py-8">
      <Breadcrumbs
        items={[
          { name: "Home", href: "/" },
          { name: "Cookie Notice", href: "/cookies" },
        ]}
      />

      <header className="border-b border-line pb-6">
        <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-accent">
          Legal
        </p>
        <h1 className="mt-2 text-[28px] font-bold leading-tight tracking-tight text-ink md:text-[36px]">
          Cookie Notice
        </h1>
        <p className="mt-3 max-w-[70ch] text-[15px] leading-relaxed text-ink-secondary md:text-[16px]">
          Last updated: 8 December 2026. This page lists the storage Orindle uses
          and what each item is for. We keep the list short on purpose.
        </p>
      </header>

      <div className="article-body mt-8 max-w-[720px]">
        <h2>What we use today</h2>
        <p>
          <strong>Nothing beyond what your browser and our host need.</strong> As
          a reader of the public site you can browse without an account, and we do
          not currently set analytics or advertising cookies. Standard operational
          data (see{" "}
          <Link href="/privacy" className="font-semibold text-accent hover:underline">
            Privacy Policy
          </Link>
          , &ldquo;Server logs&rdquo;) is processed by our host for security and
          delivery.
        </p>

        <h2>Storage that activates at launch</h2>
        <p>
          The following items are described here in advance so nothing appears
          later without notice. Each activates only when the matching feature
          goes live:
        </p>

        <div className="overflow-x-auto">
          <table>
            <thead>
              <tr>
                <th scope="col">Item</th>
                <th scope="col">Type</th>
                <th scope="col">Purpose</th>
                <th scope="col">When</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Session &amp; auth cookies</td>
                <td>Strictly necessary</td>
                <td>Keep you signed in securely to an advertiser account</td>
                <td>When accounts open</td>
              </tr>
              <tr>
                <td>Consent preference</td>
                <td>Strictly necessary</td>
                <td>Remembers the choices you make in the consent banner</td>
                <td>When analytics launch</td>
              </tr>
              <tr>
                <td>GA4 measurement</td>
                <td>Analytics</td>
                <td>Aggregated usage stats to improve the site — only after consent where required</td>
                <td>When analytics launch</td>
              </tr>
              <tr>
                <td>Ad session ID</td>
                <td>Advertising</td>
                <td>First-party, rotating identifier for ad rotation and frequency caps; not sold or cross-site tracked</td>
                <td>When ads serve</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h2>How choices work</h2>
        <ul>
          <li>
            Strictly necessary storage cannot be switched off through our banner —
            the site (and sign-in) doesn&apos;t function without it.
          </li>
          <li>
            Analytics and any non-essential measurement will be gated behind a
            consent choice you can change.
          </li>
          <li>
            You can also control cookies globally in your browser settings;
            blocking all storage may affect sign-in and preference features.
          </li>
        </ul>

        <h2>Changing your preference</h2>
        <p>
          When the consent banner is live it will include a persistent
          &ldquo;Cookie settings&rdquo; link — visible in the footer — that reopens
          your choices at any time. Until that banner launches, there is nothing
          to configure, because nothing optional is running.
        </p>

        <h2>Do Not Track &amp; GPC</h2>
        <p>
          We will honour recognised opt-out signals (such as Global Privacy
          Control) for any non-essential measurement we enable, treating them as a
          refusal of consent.
        </p>

        <h2>Questions</h2>
        <p>
          Ask us anything about storage via the{" "}
          <Link href="/contact" className="font-semibold text-accent hover:underline">
            contact page
          </Link>
          .
        </p>
      </div>

      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Cookie Notice", path: "/cookies" },
        ])}
      />
    </div>
  );
}
