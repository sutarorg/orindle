import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata, breadcrumbJsonLd } from "@/lib/seo";
import JsonLd from "@/components/JsonLd";
import { Breadcrumbs } from "@/components/ui";

export const metadata: Metadata = pageMetadata({
  title: "Fact Checking",
  description:
    "Orindle News fact-checking methodology: source hierarchy, corroboration, date verification, statistics handling, media rights and how to report an error.",
  path: "/fact-checking",
});

export default function FactCheckingPage() {
  return (
    <div className="px-4 py-6 md:px-6 md:py-8">
      <Breadcrumbs
        items={[
          { name: "Home", href: "/" },
          { name: "Fact Checking", href: "/fact-checking" },
        ]}
      />

      <header className="border-b border-line pb-6">
        <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-accent">
          Methodology
        </p>
        <h1 className="mt-2 text-[28px] font-bold leading-tight tracking-tight text-ink md:text-[36px]">
          How we check facts
        </h1>
        <p className="mt-3 max-w-[70ch] text-[15px] leading-relaxed text-ink-secondary md:text-[16px]">
          Fact-checking at Orindle is a process, not a badge. This page explains
          exactly how claims are verified before publication — and how to tell us
          when we get something wrong.
        </p>
      </header>

      <div className="article-body mt-8 max-w-[720px]">
        <h2>Source hierarchy</h2>
        <p>When two accounts of an event conflict, we resolve them in this order:</p>
        <ol>
          <li>
            <strong>Primary evidence</strong> — documents, datasets, code,
            official records, direct observation or testing by our team.
          </li>
          <li>
            <strong>Named first-hand accounts</strong> — people who were there or
            did the work, on the record.
          </li>
          <li>
            <strong>Original research</strong> — studies and reports with
            published methodology.
          </li>
          <li>
            <strong>Reputable secondary reporting</strong> — outlets with visible
            correction practices, used to find threads we then verify upward.
          </li>
          <li>
            <strong>Everything else</strong> — social posts, aggregators, press
            releases: leads to chase, never sources to cite.
          </li>
        </ol>

        <h2>Corroboration</h2>
        <p>
          Single-source claims are labelled as such or held until a second,
          independent source confirms them. &ldquo;Independent&rdquo; matters:
          two outlets citing the same press release are one source, not two.
          Extraordinary claims require primary evidence before we publish them at
          all.
        </p>

        <h2>Date &amp; context verification</h2>
        <p>
          Every claim is checked against its date. Screenshots get examined for
          editing and stale UI; statistics get checked against the reporting period
          they describe; &ldquo;new&rdquo; features are confirmed as newly released
          rather than newly discovered. Time zones, version numbers and
          availability-by-region are confirmed before they appear in copy.
        </p>

        <h2>Attribution of claims</h2>
        <p>
          We attribute claims to whoever made them — &ldquo;the company
          said,&rdquo; &ldquo;the study found&rdquo; — and keep the attribution
          attached to the sentence. We don&apos;t launder opinions into facts by
          dropping the attribution in editing.
        </p>

        <h2>Products &amp; pricing</h2>
        <p>
          Pricing, plan limits and feature availability are re-checked against
          official pricing pages at publication time, and dated when they change
          materially. Affiliate relationships, if any exist on a story, are
          disclosed on that story — they never change a verdict.
        </p>

        <h2>Handling statistics</h2>
        <ul>
          <li>Quote the number with its sample, method and period when available.</li>
          <li>Never round in a direction that flatters a narrative.</li>
          <li>Corporate-funded studies are identified as such.</li>
          <li>If the underlying data isn&apos;t inspectable, we say that plainly.</li>
        </ul>

        <h2>Media rights &amp; illustration</h2>
        <p>
          We use media we have the right to use: original artwork, licensed
          images, or material published under terms that permit reuse with
          credit. AI-generated illustrations are labeled as illustrative and never
          presented as photographs of real events. Captions and credits appear
          wherever media is used.
        </p>

        <h2>Fact, opinion and forecast</h2>
        <p>
          Facts are checkable statements. Opinions are identified as ours and
          argued from evidence. Forecasts are labelled as forecasts, with their
          assumptions visible. We don&apos;t dress predictions as reporting, and we
          don&apos;t present vendor roadmaps as shipped reality.
        </p>

        <h2>How to report an error</h2>
        <p>
          If you believe something we published is wrong, send the story URL, the
          specific claim, and your source (if you have one) via our{" "}
          <Link href="/contact" className="font-semibold text-accent hover:underline">
            contact page
          </Link>{" "}
          — choose &ldquo;Correction request&rdquo;. Substantive claims are
          investigated against the source hierarchy above; if we&apos;re wrong, we
          correct the story and date the change per our{" "}
          <Link href="/corrections" className="font-semibold text-accent hover:underline">
            corrections policy
          </Link>
          .
        </p>

        <h2>What this page does not claim</h2>
        <p>
          We don&apos;t claim that every article has been externally audited by a
          third party — it hasn&apos;t. What we promise is the process described
          here, applied consistently, with corrections when it fails.
        </p>
      </div>

      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Fact Checking", path: "/fact-checking" },
        ])}
      />
    </div>
  );
}
