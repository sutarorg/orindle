import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata, breadcrumbJsonLd } from "@/lib/seo";
import JsonLd from "@/components/JsonLd";
import { Breadcrumbs } from "@/components/ui";

export const metadata: Metadata = pageMetadata({
  title: "Advertising Disclosure",
  description:
    "How advertising works at Orindle News: clear labeling, the shared $99/month model, editorial independence, no delivery guarantees and how sponsored links are handled.",
  path: "/advertising-disclosure",
});

export default function AdvertisingDisclosurePage() {
  return (
    <div className="px-4 py-6 md:px-6 md:py-8">
      <Breadcrumbs
        items={[
          { name: "Home", href: "/" },
          { name: "Advertising Disclosure", href: "/advertising-disclosure" },
        ]}
      />

      <header className="border-b border-line pb-6">
        <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-accent">
          Transparency
        </p>
        <h1 className="mt-2 text-[28px] font-bold leading-tight tracking-tight text-ink md:text-[36px]">
          Advertising Disclosure
        </h1>
        <p className="mt-3 max-w-[70ch] text-[15px] leading-relaxed text-ink-secondary md:text-[16px]">
          Advertising pays for the reporting — and can never buy it. Here is
          exactly how ads work on Orindle.
        </p>
      </header>

      <div className="article-body mt-8 max-w-[720px]">
        <h2>Ads are always labeled</h2>
        <p>
          Every paid placement carries a clear, visible label —
          &ldquo;Advertisement&rdquo; or &ldquo;Sponsored&rdquo; — before anyone
          could mistake it for editorial content. Ad units never imitate article
          cards, headlines or our navigation, and they never appear inside the
          body copy of a story disguised as a recommendation.
        </p>

        <h2>The membership model</h2>
        <p>
          Orindle sells one advertising product: a shared membership at{" "}
          <strong>$99 USD per month</strong>, with up to{" "}
          <strong>20 active memberships</strong> at launch. Members submit
          creatives for review; approved creatives share a{" "}
          <strong>dynamic rotation pool</strong>. Advertisers{" "}
          <strong>cannot select or reserve a physical position</strong> — side
          rail and in-article slots are assigned at serve time, rotated fairly.
        </p>

        <h2>No delivery guarantees</h2>
        <p>
          We do not guarantee impressions, clicks, traffic, conversions or
          campaign outcomes. Placement availability depends on viewport, layout
          geometry and our reader-comfort rules — which can omit in-article
          opportunities entirely. We report what was measured; we don&apos;t
          promise what might happen.
        </p>

        <h2>Editorial independence</h2>
        <ul>
          <li>
            Advertisers have no approval, veto or review over editorial content.
          </li>
          <li>
            Advertising relationships never determine which stories we cover or
            how we cover them.
          </li>
          <li>
            Negative coverage of a company never changes its ad rotation status,
            and vice versa.
          </li>
          <li>
            Editorial decisions are made under our{" "}
            <Link href="/editorial-policy" className="font-semibold text-accent hover:underline">
              editorial policy
            </Link>
            .
          </li>
        </ul>

        <h2>Sponsored links &amp; placements</h2>
        <p>
          If a paid placement ever extends beyond banner inventory, it will be
          labeled &ldquo;Sponsored&rdquo; at the placement itself, will not use
          the Orindle Editorial Team byline, and will be listed here if the format
          is new. We do not publish sponsored articles presented as independent
          journalism.
        </p>

        <h2>Review &amp; moderation</h2>
        <p>
          Every creative and destination URL is reviewed before entering
          rotation and can be re-reviewed later. Ads that mimic editorial design,
          make unverifiable claims, or clash with our audience are declined. See{" "}
          <Link href="/advertise" className="font-semibold text-accent hover:underline">
            Advertise
          </Link>{" "}
          for creative specifications.
        </p>

        <h2>Affiliate links</h2>
        <p>
          If we ever use affiliate links, they will be disclosed on the story
          containing them, near the link. They do not affect our verdicts.{" "}
          <em>No affiliate relationships exist on the site today.</em>
        </p>

        <h2>Questions</h2>
        <p>
          Advertising questions:{" "}
          <Link href="/contact" className="font-semibold text-accent hover:underline">
            contact us
          </Link>{" "}
          or read the{" "}
          <Link href="/advertise" className="font-semibold text-accent hover:underline">
            advertising overview
          </Link>
          .
        </p>
      </div>

      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Advertising Disclosure", path: "/advertising-disclosure" },
        ])}
      />
    </div>
  );
}
