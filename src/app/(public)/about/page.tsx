import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { pageMetadata, breadcrumbJsonLd } from "@/lib/seo";
import JsonLd from "@/components/JsonLd";
import { ButtonLink } from "@/components/ui";

export const metadata: Metadata = pageMetadata({
  title: "About",
  description:
    "Orindle News is an independent publication covering AI, technology and business developments shaping how people work, earn, build and innovate — with human editorial review at every step.",
  path: "/about",
});

const SECTIONS = [
  { id: "mission", label: "Mission" },
  { id: "audience", label: "Who we're for" },
  { id: "coverage", label: "What we cover" },
  { id: "principles", label: "Editorial principles" },
  { id: "research", label: "How we research" },
  { id: "ai", label: "AI & human review" },
  { id: "corrections", label: "Corrections" },
  { id: "advertising", label: "Advertising separation" },
];

export default function AboutPage() {
  return (
    <div className="px-4 py-6 md:px-6 md:py-8">
      <BreadcrumbsLite />

      <header className="border-b border-line pb-8">
        <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-accent">
          About
        </p>
        <h1 className="mt-2 max-w-[22ch] text-[30px] font-bold leading-[1.12] tracking-tight text-ink sm:text-[36px] md:text-[44px]">
          A publication for people building what&apos;s next
        </h1>
        <p className="mt-4 max-w-[64ch] text-[16px] leading-relaxed text-ink-secondary md:text-[17px]">
          Orindle News reports on the technology, AI and business developments
          shaping how people work, earn, build and innovate — written for readers
          who want signal, not hype, and reviewed by humans before anything
          publishes.
        </p>
      </header>

      <div className="relative mt-8 aspect-[16/9] w-full overflow-hidden rounded-card border border-line bg-page sm:aspect-[2/1]">
        <Image
          src="/art/about-abstract.jpg"
          alt="Abstract illustration of overlapping editorial layout grids with a single blue accent"
          fill
          sizes="(max-width: 1024px) 100vw, 1100px"
          className="object-cover"
          priority
        />
      </div>
      <p className="mt-2 text-[12px] text-ink-muted">
        Illustration — original abstract artwork (AI-generated, decorative).
      </p>

      {/* Section navigation */}
      <nav
        aria-label="On this page"
        className="mt-8 rounded-card border border-line bg-page/60 p-4"
      >
        <p className="text-[11px] font-bold uppercase tracking-[0.07em] text-ink-muted">
          On this page
        </p>
        <ul className="mt-2 grid gap-x-6 gap-y-1 sm:grid-cols-2 lg:grid-cols-4">
          {SECTIONS.map((s) => (
            <li key={s.id}>
              <a
                href={`#${s.id}`}
                className="inline-flex min-h-10 items-center text-sm font-medium text-ink hover:text-accent"
              >
                {s.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <div className="article-body mt-10 max-w-[720px]">
        <section id="mission" className="scroll-mt-24">
          <h2>Our mission</h2>
          <p>
            Orindle exists to make fast-moving technology comprehensible and
            useful. We cover the tools, shifts and business models that change how
            work gets done — and we ignore the noise that doesn&apos;t. Every piece
            should leave you knowing something you didn&apos;t, or doing something
            better than you could before.
          </p>
        </section>

        <section id="audience" className="scroll-mt-24">
          <h2>Who we&apos;re for</h2>
          <p>
            Our readers are entrepreneurs, small-business owners, freelancers,
            creators, professionals, students and technology enthusiasts — a global,
            English-speaking audience that reads to decide, not just to be
            entertained. If you run a business, ship a product, manage a team or
            plan a career, Orindle is written for you.
          </p>
        </section>

        <section id="coverage" className="scroll-mt-24">
          <h2>What we cover</h2>
          <ul>
            <li>AI &amp; technology news — models, platforms, infrastructure and their real limits</li>
            <li>Software &amp; productivity — applications and workflows that genuinely save time</li>
            <li>Small-business technology and automation that pays for itself</li>
            <li>Freelancing, online business and digital entrepreneurship</li>
            <li>E-commerce, marketing and search — what changes as channels evolve</li>
            <li>Startups, fintech, cybersecurity and the future of work</li>
          </ul>
          <p>
            We also publish topic hubs that connect guides, news and reviews into
            coherent reading paths. Each section has a{" "}
            <Link href="/category/ai-technology">distinct editorial introduction</Link>{" "}
            so you always know what you&apos;re getting into.
          </p>
        </section>

        <section id="principles" className="scroll-mt-24">
          <h2>Editorial principles</h2>
          <ul>
            <li>
              <strong>Independence first.</strong> Advertisers never influence
              coverage, rankings or wording. See our{" "}
              <Link href="/advertising-disclosure">advertising disclosure</Link>.
            </li>
            <li>
              <strong>Specifics over superlatives.</strong> We avoid unsourced
              claims, breathless framing and promises no one can keep.
            </li>
            <li>
              <strong>Name the limits.</strong> If a tool, statistic or method has
              caveats, the caveats ship with the story.
            </li>
            <li>
              <strong>One editorial voice.</strong> Everything publishes under the{" "}
              <strong>Orindle Editorial Team</strong> byline — accountability sits
              with the team, not a rotating cast of personas.
            </li>
          </ul>
          <p>
            The full standards live in our{" "}
            <Link href="/editorial-policy">editorial policy</Link>.
          </p>
        </section>

        <section id="research" className="scroll-mt-24">
          <h2>How we research</h2>
          <p>
            Stories start with primary material: official documentation, direct
            testing, company disclosures, public data and interviews where
            possible. Secondary reporting is used to find threads, then verified
            against originals. Product claims are checked against current pricing
            pages and terms, and statistics are traced to the study or dataset they
            came from — not to the press release that cited it.
          </p>
          <p>
            Our{" "}
            <Link href="/fact-checking">fact-checking page</Link> explains the
            source hierarchy we use and how readers can challenge any claim we
            publish.
          </p>
        </section>

        <section id="ai" className="scroll-mt-24">
          <h2>How AI assists — and where humans decide</h2>
          <p>
            Orindle uses AI as a research and drafting assistant: to summarise
            long documents, compare documentation versions, organise notes and
            suggest structures. It does not decide what we publish.
          </p>
          <p>
            Every article passes human editorial review — fact, tone and framing —
            before it appears on the site, and a named member of the editorial team
            approves publication. We do not publish unreviewed machine output at
            scale, and we never present generated text as first-hand experience.
            Where a story relies on AI-assisted analysis, we say so.
          </p>
        </section>

        <section id="corrections" className="scroll-mt-24">
          <h2>Corrections</h2>
          <p>
            If something is wrong, we want to know. Material corrections are
            applied promptly, dated and explained on the story. The process is
            documented on our{" "}
            <Link href="/corrections">corrections page</Link>.
          </p>
        </section>

        <section id="advertising" className="scroll-mt-24">
          <h2>Advertising separation</h2>
          <p>
            Ads are clearly labeled, never disguised as editorial, and never buy
            coverage. Our advertising model — a flat shared membership at $99 USD
            per month with no advertiser-selected positions — is described in full
            on the{" "}
            <Link href="/advertise">advertise page</Link> and the{" "}
            <Link href="/advertising-disclosure">advertising disclosure</Link>.
          </p>
        </section>
      </div>

      <div className="mt-10 flex flex-wrap gap-3">
        <ButtonLink href="/editorial-policy">Read the editorial policy</ButtonLink>
        <ButtonLink href="/contact" variant="secondary">
          Contact the newsroom
        </ButtonLink>
      </div>

      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "About", path: "/about" },
        ])}
      />
    </div>
  );
}

function BreadcrumbsLite() {
  return (
    <nav aria-label="Breadcrumb" className="mb-4">
      <ol className="flex items-center gap-1.5 text-[12px] text-ink-muted">
        <li>
          <Link href="/" className="hover:text-accent hover:underline underline-offset-2">
            Home
          </Link>
        </li>
        <li aria-hidden="true" className="text-line">
          /
        </li>
        <li aria-current="page" className="text-ink-secondary">
          About
        </li>
      </ol>
    </nav>
  );
}
