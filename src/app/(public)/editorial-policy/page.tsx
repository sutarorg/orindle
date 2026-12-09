import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata, breadcrumbJsonLd } from "@/lib/seo";
import JsonLd from "@/components/JsonLd";
import { Breadcrumbs } from "@/components/ui";

export const metadata: Metadata = pageMetadata({
  title: "Editorial Policy",
  description:
    "How Orindle News selects topics, researches, sources, reviews with humans, corrects errors and separates advertising from editorial decisions.",
  path: "/editorial-policy",
});

const SECTIONS = [
  { id: "purpose", label: "Purpose & scope" },
  { id: "selection", label: "Topic selection" },
  { id: "research", label: "Research standards" },
  { id: "sources", label: "Source standards" },
  { id: "independence", label: "Independence" },
  { id: "ai", label: "Use of AI" },
  { id: "review", label: "Human review" },
  { id: "corrections", label: "Corrections" },
  { id: "sponsored", label: "Sponsored content" },
  { id: "prohibited", label: "Prohibited practices" },
];

export default function EditorialPolicyPage() {
  return (
    <div className="px-4 py-6 md:px-6 md:py-8">
      <Breadcrumbs
        items={[
          { name: "Home", href: "/" },
          { name: "Editorial Policy", href: "/editorial-policy" },
        ]}
      />

      <header className="border-b border-line pb-6">
        <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-accent">
          Standards
        </p>
        <h1 className="mt-2 text-[28px] font-bold leading-tight tracking-tight text-ink md:text-[36px]">
          Editorial Policy
        </h1>
        <p className="mt-3 max-w-[70ch] text-[15px] leading-relaxed text-ink-secondary md:text-[16px]">
          This policy governs everything published under the Orindle Editorial
          Team byline. It is written to be read — not to be skimmed past — and it
          applies equally to news, guides, reviews and topic hubs.
        </p>
      </header>

      {/* Table of contents */}
      <nav
        aria-label="Policy contents"
        className="mt-6 hidden rounded-card border border-line bg-page/60 p-5 md:block"
      >
        <p className="text-[11px] font-bold uppercase tracking-[0.07em] text-ink-muted">
          Contents
        </p>
        <ol className="mt-3 grid gap-x-8 gap-y-1.5 sm:grid-cols-2">
          {SECTIONS.map((s, i) => (
            <li key={s.id} className="text-sm">
              <a
                href={`#${s.id}`}
                className="inline-flex min-h-9 items-center gap-2 font-medium text-ink hover:text-accent"
              >
                <span className="w-5 text-ink-muted">{i + 1}.</span>
                {s.label}
              </a>
            </li>
          ))}
        </ol>
      </nav>

      {/* Stacked section navigation for mobile */}
      <nav
        aria-label="Policy sections"
        className="mt-6 md:hidden"
      >
        <div className="chip-row">
          {SECTIONS.map((s) => (
            <a
              key={s.id}
              href={`#${s.id}`}
              className="inline-flex min-h-10 shrink-0 items-center rounded-[5px] border border-line bg-surface px-3 text-[13px] font-semibold text-ink-secondary"
            >
              {s.label}
            </a>
          ))}
        </div>
      </nav>

      <div className="article-body mt-8 max-w-[720px]">
        <section id="purpose" className="scroll-mt-24">
          <h2>1. Purpose &amp; scope</h2>
          <p>
            Orindle News covers technology, AI and business developments that
            affect how people work, earn, build and innovate. This policy applies
            to all editorial formats — news articles, guides, reviews, analysis and
            topic hubs — on orindle.com.
          </p>
          <p>
            Our aim is useful, accurate, plainly written reporting for a global
            English-speaking audience. We would rather publish nothing than
            publish something we haven&apos;t verified.
          </p>
        </section>

        <section id="selection" className="scroll-mt-24">
          <h2>2. Topic selection</h2>
          <p>
            Stories are chosen for relevance to our readers&apos; decisions: will
            this change how someone builds, buys, hires or works? We prioritise
            developments with primary evidence — releases, filings, documentation,
            data — over speculation, and we avoid chasing viral claims we cannot
            substantiate.
          </p>
          <p>
            Volume is never a target. We do not produce content in bulk to game
            search engines; Google&apos;s guidance on helpful, people-first content
            matches our own instincts — original value beats scaled repetition.
          </p>
        </section>

        <section id="research" className="scroll-mt-24">
          <h2>3. Research standards</h2>
          <ul>
            <li>Start from primary material: official docs, direct testing, public data, filings.</li>
            <li>Verify product claims against current pricing pages, terms and availability.</li>
            <li>Trace every statistic to its original study or dataset — not a press release citing it.</li>
            <li>Record what we could not verify and either exclude it or label it clearly.</li>
            <li>Distinguish fact, opinion and forecast explicitly, in the text itself.</li>
          </ul>
        </section>

        <section id="sources" className="scroll-mt-24">
          <h2>4. Source standards</h2>
          <p>
            Preferred sources, in order: primary documents and first-hand testing;
            named human experts with relevant standing; original research from
            reputable institutions; established outlets with a correction record.
            Anonymous sources are used only when the information is materially
            important and attribution would cause harm — and at least one editor
            must know the source&apos;s identity.
          </p>
          <p>
            Where a story relies on external material, links and attribution appear
            in the story or in the sources block beneath it. See our{" "}
            <Link href="/fact-checking">fact-checking page</Link> for the full
            hierarchy.
          </p>
        </section>

        <section id="independence" className="scroll-mt-24">
          <h2>5. Independence</h2>
          <p>
            No advertiser, sponsor, partner or vendor can purchase coverage,
            influence wording, or suppress a story. Advertising membership buys
            rotation in clearly labeled ad slots — nothing more. Commercial
            relationships are disclosed on the stories where they matter, and our{" "}
            <Link href="/advertising-disclosure">advertising disclosure</Link>{" "}
            describes the model in full.
          </p>
        </section>

        <section id="ai" className="scroll-mt-24">
          <h2>6. Use of AI</h2>
          <p>
            AI tools assist our workflow as research and drafting aids: summarising
            long documents, comparing documentation versions, structuring notes and
            suggesting outlines. They do not select stories, make factual claims
            without verification, or approve publication.
          </p>
          <ul>
            <li>No unreviewed machine-generated text is published.</li>
            <li>AI output is treated as a draft to check, never as a source.</li>
            <li>Where AI materially shaped the analysis, we disclose it in the story.</li>
            <li>Generated images, when used, are labeled as illustrative and never presented as documentary photography.</li>
          </ul>
        </section>

        <section id="review" className="scroll-mt-24">
          <h2>7. Human review</h2>
          <p>
            Every article passes a human editorial review covering facts, tone,
            framing and legal risk before publication, and a named member of the
            editorial team approves it. The single byline —{" "}
            <strong>Orindle Editorial Team</strong> — reflects collective
            accountability: there are no ghost personas and no individual author
            profiles.
          </p>
        </section>

        <section id="corrections" className="scroll-mt-24">
          <h2>8. Corrections</h2>
          <p>
            Errors are fixed promptly. Material corrections are dated, explained on
            the story, and logged on the{" "}
            <Link href="/corrections">corrections page</Link>. Cosmetic edits
            (typo fixes, clarity rewrites that don&apos;t change meaning) are made
            silently.
          </p>
        </section>

        <section id="sponsored" className="scroll-mt-24">
          <h2>9. Sponsored content</h2>
          <p>
            Orindle does not publish sponsored articles disguised as journalism. If
            a paid placement ever appears beyond banner inventory, it will carry an
            unmistakable &ldquo;Sponsored&rdquo; label, will not use the editorial
            byline, and will not be assigned editorial coverage in exchange.
          </p>
        </section>

        <section id="prohibited" className="scroll-mt-24">
          <h2>10. Prohibited practices</h2>
          <ul>
            <li>Publishing unverified claims because they are trending</li>
            <li>Keyword stuffing, doorway pages or templated content produced for volume</li>
            <li>Fabricated quotes, sources, statistics, reviews or ratings</li>
            <li>Undisclosed conflicts of interest by contributors or reviewers</li>
            <li>Deleting stories to hide errors instead of correcting them</li>
            <li>Promising readers outcomes (rankings, returns, earnings) we cannot guarantee</li>
          </ul>
          <p>
            Questions about this policy?{" "}
            <Link href="/contact" className="font-semibold text-accent hover:underline">
              Contact the newsroom
            </Link>
            .
          </p>
        </section>
      </div>

      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Editorial Policy", path: "/editorial-policy" },
        ])}
      />
    </div>
  );
}
