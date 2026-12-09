import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata, breadcrumbJsonLd } from "@/lib/seo";
import JsonLd from "@/components/JsonLd";
import { Breadcrumbs, ButtonLink } from "@/components/ui";

export const metadata: Metadata = pageMetadata({
  title: "Corrections",
  description:
    "How Orindle News handles correction requests, evaluates factual errors, dates material changes and communicates them to readers.",
  path: "/corrections",
});

export default function CorrectionsPage() {
  return (
    <div className="px-4 py-6 md:px-6 md:py-8">
      <Breadcrumbs
        items={[
          { name: "Home", href: "/" },
          { name: "Corrections", href: "/corrections" },
        ]}
      />

      <header className="border-b border-line pb-6">
        <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-accent">
          Accountability
        </p>
        <h1 className="mt-2 text-[28px] font-bold leading-tight tracking-tight text-ink md:text-[36px]">
          Corrections
        </h1>
        <p className="mt-3 max-w-[70ch] text-[15px] leading-relaxed text-ink-secondary md:text-[16px]">
          Getting things right is a process that includes getting things wrong
          quickly, fixing them visibly, and telling readers what changed.
        </p>
      </header>

      <div className="article-body mt-8 max-w-[720px]">
        <h2>How to report an error</h2>
        <p>
          Send us the story URL, the exact claim you believe is wrong, and — if
          you have it — the correct information or a link to your source. The
          fastest route is the contact form with{" "}
          <strong>Correction request</strong> selected as the reason:
        </p>
        <ul>
          <li>
            <Link href="/contact" className="font-semibold text-accent hover:underline">
              Open the contact form
            </Link>
          </li>
          <li>
            Or email the newsroom directly at{" "}
            <a
              href="mailto:tejassutar.business@gmail.com"
              className="font-semibold text-accent hover:underline"
            >
              tejassutar.business@gmail.com
            </a>{" "}
            with &ldquo;Correction&rdquo; in the subject line.
          </li>
        </ul>

        <h2>How claims are evaluated</h2>
        <ol>
          <li>
            <strong>Acknowledge receipt.</strong> Correction requests are logged
            and prioritised ahead of general feedback.
          </li>
          <li>
            <strong>Re-check against sources.</strong> We return to the original
            material, documentation or data the story relied on.
          </li>
          <li>
            <strong>Seek corroboration.</strong> Where our source and your source
            conflict, we apply the hierarchy on our{" "}
            <Link href="/fact-checking">fact-checking page</Link> and, if needed,
            contact the parties involved.
          </li>
          <li>
            <strong>Decide and act.</strong> Confirmed errors are corrected;
            disputed claims are re-examined or annotated; matters of opinion or
            interpretation are not corrections, but we will clarify wording if it
            misled.
          </li>
        </ol>

        <h2>What gets corrected</h2>
        <ul>
          <li>Factual errors: names, numbers, dates, quotes, product capabilities</li>
          <li>Misleading framing that changes the meaning of a claim</li>
          <li>Missing context that materially alters a statement</li>
          <li>Broken or wrong attributions and source links</li>
        </ul>

        <h2>How significant changes are indicated</h2>
        <p>
          Material corrections are marked on the story itself with a dated note —
          for example, <em>&ldquo;Updated 8 December 2026: corrected the plan
          limit stated in paragraph three.&rdquo;</em> — placed where readers will
          see it, not buried in a footer. Small fixes (typos, formatting, clarity
          edits that don&apos;t change meaning) are made without a note.
        </p>

        <h2>Dating material corrections</h2>
        <p>
          When a correction changes how a reader would act on the story, the note
          carries the date of the change and a plain-language description of what
          changed. The original claim is never silently rewritten as if it had
          always been correct.
        </p>

        <h2>What we don&apos;t do</h2>
        <ul>
          <li>We don&apos;t delete published stories to avoid correcting them.</li>
          <li>We don&apos; accept payment for corrections or retractions.</li>
          <li>
            We don&apos;t publish a &ldquo;corrections log&rdquo; of past cases
            that hasn&apos;t happened yet — this page will list material
            corrections once there are any to list.
          </li>
        </ul>

        <h2>Still think we&apos;re wrong?</h2>
        <p>
          If a concern remains unresolved, reply to our response or use the{" "}
          <Link href="/contact" className="font-semibold text-accent hover:underline">
            contact page
          </Link>{" "}
          again with &ldquo;Editorial feedback&rdquo; — a second set of editorial
          eyes will review it.
        </p>
      </div>

      <div className="mt-8 flex flex-wrap gap-3">
        <ButtonLink href="/contact">Report a correction</ButtonLink>
        <ButtonLink href="/fact-checking" variant="secondary">
          Our fact-checking method
        </ButtonLink>
      </div>

      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Corrections", path: "/corrections" },
        ])}
      />
    </div>
  );
}
