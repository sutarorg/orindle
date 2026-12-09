import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { SITE } from "@/lib/content";
import { pageMetadata, breadcrumbJsonLd } from "@/lib/seo";
import JsonLd from "@/components/JsonLd";
import { ButtonLink } from "@/components/ui";

export const metadata: Metadata = pageMetadata({
  title: "Advertise",
  description:
    "Advertise with Orindle News: one shared membership at $99 USD/month, up to 20 active members at launch, clearly labeled placements and honest reporting — no guaranteed reach.",
  path: "/advertise",
});

const FAQ = [
  {
    q: "How much does it cost?",
    a: "One price: $99 USD per month, billed recurring through our payment provider Dodo Payments. There are no setup fees and no tiers. The launch cohort is capped at 20 active memberships; after that, new applicants join a waitlist.",
  },
  {
    q: "Can I choose where my ad appears?",
    a: "No. Advertisers never select or reserve a physical position. All approved creatives share one dynamic pool, and placements are assigned at serve time. This keeps rotation fair across members and keeps editorial layout decisions independent from advertisers.",
  },
  {
    q: "What placements exist?",
    a: "On wide desktop screens where the layout allows, five 16:9 slots run down each side of the page, outside the reading panel. On tablets and phones, responsive in-article opportunities appear inside long articles when our reader-comfort rules allow them — sometimes fewer, sometimes none.",
  },
  {
    q: "Do you guarantee impressions, clicks or sales?",
    a: "No. We don't guarantee delivery volume, click volume, traffic or campaign outcomes — anyone who does is guessing. What we do provide is clear labeling, editorially safe placement, and honest reporting of what was actually served.",
  },
  {
    q: "What are the creative requirements?",
    a: "Static images (PNG, JPG or WebP), 16:9 for side-rail slots — 1280×720 or 640×360 recommended — and responsive images up to 728×90 or 300×250 for in-article placements. Maximum file size 500 KB, no auto-playing audio, no flashing effects, no cookie-clever tricks. Final landing URLs must be accurate and https.",
  },
  {
    q: "How does review work?",
    a: "Every creative and destination URL is reviewed before it enters the rotation. We reject ads that imitate editorial content, make unverifiable claims, promote deceptive schemes or clash with the publication's audience. You'll be told why if something is declined.",
  },
  {
    q: "What reporting do I get?",
    a: "Advertisers get an account dashboard with delivery and click reporting for their creatives. Reporting reflects measured delivery — not estimates dressed up as facts.",
  },
  {
    q: "How do billing and cancellation work?",
    a: "The membership renews automatically each month at $99 USD until canceled. You can cancel before the next renewal date from your billing portal; access continues to the end of the paid period. Refunds are handled according to our terms and applicable law.",
  },
];

const SPECS = [
  {
    placement: "Desktop side rails (16:9)",
    formats: "PNG, JPG, WebP",
    sizes: "1280×720 or 640×360 (fluid, aspect preserved)",
    limit: "500 KB",
  },
  {
    placement: "In-article (tablet & mobile)",
    formats: "PNG, JPG, WebP",
    sizes: "Up to 728×90 or 300×250",
    limit: "500 KB",
  },
];

export default function AdvertisePage() {
  return (
    <div className="px-4 py-6 md:px-6 md:py-8">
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
            Advertise
          </li>
        </ol>
      </nav>

      <div className="overflow-hidden rounded-card border border-line bg-surface">
        <div className="relative aspect-[16/9] w-full bg-page sm:aspect-[21/9]">
          <Image
            src="/art/advertise-abstract.jpg"
            alt="Abstract illustration of two outlined banner frames beside an abstract reading column"
            fill
            sizes="(max-width: 1024px) 100vw, 1100px"
            className="object-cover"
            priority
          />
        </div>
        <div className="p-5 sm:p-8">
          <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-accent">
            Partner with Orindle
          </p>
          <h1 className="mt-2 max-w-[24ch] text-[28px] font-bold leading-[1.14] tracking-tight text-ink sm:text-[34px] md:text-[40px]">
            Reach readers who build, earn and decide with technology
          </h1>
          <p className="mt-4 max-w-[64ch] text-[15px] leading-relaxed text-ink-secondary md:text-[16px]">
            Orindle News serves a global audience of entrepreneurs, small-business
            owners, freelancers and professionals who read carefully before they
            buy. Our advertising is simple, transparent and clearly separated from
            the journalism.
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <ButtonLink href="/signup">Sign up — $99/month</ButtonLink>
            <ButtonLink href="/login" variant="secondary">
              Advertiser login
            </ButtonLink>
          </div>

          <p className="mt-4 text-[13px] text-ink-muted">
            Recurring billing disclosure: $99 USD per month, auto-renews until
            canceled · Launch cap: 20 active memberships · No guaranteed reach,
            clicks or results.
          </p>
        </div>
      </div>

      {/* The offer */}
      <section aria-labelledby="offer-heading" className="mt-12">
        <h2
          id="offer-heading"
          className="text-[21px] font-bold tracking-tight text-ink md:text-[24px]"
        >
          One plan. No position shopping.
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              t: "$99 USD / month",
              d: "One flat recurring price for every member. No setup fees, no tiers, no auction.",
            },
            {
              t: "20 memberships at launch",
              d: "A deliberate cap that keeps rotation meaningful for everyone inside the pool.",
            },
            {
              t: "Shared dynamic pool",
              d: "All approved creatives rotate together — advertisers never pick or reserve a slot.",
            },
            {
              t: "Honest reporting",
              d: "Delivery and click reporting based on what was actually measured, clearly labeled.",
            },
          ].map((f) => (
            <div key={f.t} className="rounded-card border border-line bg-surface p-5">
              <p className="text-[15px] font-semibold text-ink">{f.t}</p>
              <p className="mt-2 text-sm leading-relaxed text-ink-secondary">{f.d}</p>
            </div>
          ))}
        </div>
        <p className="mt-4 max-w-[70ch] text-[13px] leading-relaxed text-ink-muted">
          We don&apos;t publish audience-size claims we can&apos;t measure, and we
          won&apos;t promise first-page rankings, minimum impressions or campaign
          outcomes. Reach depends on real reader behavior — we report it, we don&apos;t
          invent it.
        </p>
      </section>

      {/* How it works */}
      <section aria-labelledby="how-heading" className="mt-12">
        <h2
          id="how-heading"
          className="text-[21px] font-bold tracking-tight text-ink md:text-[24px]"
        >
          How it works
        </h2>
        <ol className="mt-4 grid gap-4 md:grid-cols-3">
          {[
            {
              t: "1. Create your account",
              d: "Sign up and complete billing through our secure payment provider, Dodo Payments.",
            },
            {
              t: "2. Submit your creative",
              d: "Upload a compliant banner and destination URL. Our team reviews both before anything runs.",
            },
            {
              t: "3. Rotate with the pool",
              d: "Once approved, your creative joins the shared rotation wherever the layout allows — side rails on wide screens, labeled in-article slots on smaller ones.",
            },
          ].map((s) => (
            <li key={s.t} className="rounded-card border border-line bg-surface p-5">
              <p className="text-[15px] font-semibold text-ink">{s.t}</p>
              <p className="mt-2 text-sm leading-relaxed text-ink-secondary">{s.d}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Placements */}
      <section aria-labelledby="placements-heading" className="mt-12">
        <h2
          id="placements-heading"
          className="text-[21px] font-bold tracking-tight text-ink md:text-[24px]"
        >
          Where ads appear
        </h2>
        <div className="mt-4 space-y-4">
          <div className="rounded-card border border-line bg-surface p-5">
            <p className="text-[15px] font-semibold text-ink">
              Desktop side rails — five slots per side
            </p>
            <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
              On wide desktop screens where geometry allows, a five-slot 16:9 rail
              runs down each side of the page — entirely outside the central
              reading panel. When a viewport can&apos;t fit the rails without
              squeezing the article, they collapse to in-article placements instead.
              Every slot is labeled &ldquo;Advertisement&rdquo;.
            </p>
          </div>
          <div className="rounded-card border border-line bg-surface p-5">
            <p className="text-[15px] font-semibold text-ink">
              In-article opportunities — tablet &amp; mobile
            </p>
            <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
              Long articles can carry up to five labeled in-article placements
              between major sections. Our reader-comfort rules may omit some or all
              of them — reading quality outranks ad fill. Ads never interrupt the
              opening of a story.
            </p>
          </div>
        </div>
      </section>

      {/* Specs */}
      <section aria-labelledby="specs-heading" className="mt-12">
        <h2
          id="specs-heading"
          className="text-[21px] font-bold tracking-tight text-ink md:text-[24px]"
        >
          Creative specifications
        </h2>
        <div className="mt-4 overflow-x-auto rounded-card border border-line">
          <table className="w-full min-w-[560px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-line bg-page">
                <th scope="col" className="px-4 py-3 font-semibold text-ink">
                  Placement
                </th>
                <th scope="col" className="px-4 py-3 font-semibold text-ink">
                  Formats
                </th>
                <th scope="col" className="px-4 py-3 font-semibold text-ink">
                  Sizes
                </th>
                <th scope="col" className="px-4 py-3 font-semibold text-ink">
                  Max size
                </th>
              </tr>
            </thead>
            <tbody>
              {SPECS.map((row) => (
                <tr key={row.placement} className="border-b border-line last:border-b-0">
                  <td className="px-4 py-3 font-medium text-ink">{row.placement}</td>
                  <td className="px-4 py-3 text-ink-secondary">{row.formats}</td>
                  <td className="px-4 py-3 text-ink-secondary">{row.sizes}</td>
                  <td className="px-4 py-3 text-ink-secondary">{row.limit}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 max-w-[70ch] text-[13px] leading-relaxed text-ink-muted">
          Moderation: ads must be truthful, https, and free of deceptive patterns,
          flashing effects and misleading claims. Ads that imitate editorial
          content are rejected outright. Approved creatives can be re-reviewed at
          any time if destination content changes.
        </p>
      </section>

      {/* FAQ */}
      <section aria-labelledby="faq-heading" className="mt-12">
        <h2
          id="faq-heading"
          className="text-[21px] font-bold tracking-tight text-ink md:text-[24px]"
        >
          Frequently asked questions
        </h2>
        <div className="mt-4 divide-y divide-line rounded-card border border-line bg-surface">
          {FAQ.map((item) => (
            <details key={item.q} className="group px-5 py-4">
              <summary className="cursor-pointer list-none text-[15px] font-semibold text-ink marker:hidden">
                <span
                  aria-hidden="true"
                  className="mr-2 inline-block text-accent transition-transform group-open:rotate-90"
                >
                  ›
                </span>
                {item.q}
              </summary>
              <p className="mt-2 max-w-[70ch] pl-5 text-sm leading-relaxed text-ink-secondary">
                {item.a}
              </p>
            </details>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section
        aria-labelledby="cta-heading"
        className="mt-12 rounded-card border border-line bg-page/60 p-6 sm:p-8"
      >
        <h2
          id="cta-heading"
          className="text-[21px] font-bold tracking-tight text-ink md:text-[24px]"
        >
          Ready to join the launch cohort?
        </h2>
        <p className="mt-2 max-w-[64ch] text-sm leading-relaxed text-ink-secondary">
          Create an advertiser account to submit your first creative, or log in if
          you already have one. Questions first?{" "}
          <Link href="/contact" className="font-semibold text-accent hover:underline">
            Contact us
          </Link>{" "}
          and we&apos;ll answer before you spend anything.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <ButtonLink href="/signup">Create advertiser account</ButtonLink>
          <ButtonLink href="/login" variant="secondary">
            Advertiser login
          </ButtonLink>
        </div>
        <p className="mt-4 text-[13px] text-ink-muted">
          Billing processed by Dodo Payments · $99 USD/month recurring ·{" "}
          {SITE.advertise.maxActiveMemberships} active memberships at launch.
        </p>
      </section>

      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Advertise", path: "/advertise" },
        ])}
      />
    </div>
  );
}
