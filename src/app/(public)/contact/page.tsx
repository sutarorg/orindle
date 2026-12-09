import type { Metadata } from "next";
import Link from "next/link";
import { SITE } from "@/lib/content";
import { pageMetadata, breadcrumbJsonLd } from "@/lib/seo";
import JsonLd from "@/components/JsonLd";
import ContactForm from "@/components/forms/ContactForm";

export const metadata: Metadata = pageMetadata({
  title: "Contact",
  description:
    "Contact the Orindle News team — editorial feedback, corrections, partnerships, advertising and general enquiries.",
  path: "/contact",
});

const REASONS = [
  {
    title: "Editorial feedback",
    text: "Tell us what we got right, what we missed, or what we should investigate next.",
  },
  {
    title: "Corrections",
    text: "Spotted a factual error? Send the story URL and the correct information — see our corrections process.",
  },
  {
    title: "Partnerships",
    text: "Collaborations, syndication and institutional enquiries for the newsroom.",
  },
  {
    title: "Advertising",
    text: "Questions about the $99/month shared advertising membership, creatives or billing.",
  },
];

export default function ContactPage() {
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
            Contact
          </li>
        </ol>
      </nav>

      <header className="border-b border-line pb-6">
        <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-accent">
          Contact
        </p>
        <h1 className="mt-2 text-[28px] font-bold leading-tight tracking-tight text-ink md:text-[36px]">
          Talk to the Orindle team
        </h1>
        <p className="mt-3 max-w-[68ch] text-[15px] leading-relaxed text-ink-secondary md:text-[16px]">
          Choose the reason that fits best — it helps us route your message to the
          right place. We read everything, though we can&apos;t promise a personal
          reply to every note.
        </p>
      </header>

      <div className="mt-8 lg:flex lg:gap-10">
        <div className="min-w-0 flex-1">
          <section aria-label="Reasons to contact us" className="mb-8">
            <ul className="grid gap-3 sm:grid-cols-2">
              {REASONS.map((r) => (
                <li
                  key={r.title}
                  className="rounded-card border border-line bg-surface p-4"
                >
                  <h2 className="text-[15px] font-semibold text-ink">{r.title}</h2>
                  <p className="mt-1 text-sm leading-relaxed text-ink-secondary">
                    {r.text}
                  </p>
                </li>
              ))}
            </ul>
          </section>

          <section aria-label="Contact form">
            <h2 className="text-[19px] font-bold tracking-tight text-ink md:text-[22px]">
              Send a message
            </h2>
            <div className="mt-4">
              <ContactForm />
            </div>
          </section>
        </div>

        <aside
          aria-label="Direct contact"
          className="mt-10 lg:mt-0 lg:w-[300px] lg:shrink-0"
        >
          <div className="rounded-card border border-line bg-page/60 p-5">
            <h2 className="text-[13px] font-bold uppercase tracking-[0.07em] text-ink">
              Email us directly
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
              Prefer your own mail client? Write to the newsroom address:
            </p>
            <a
              href={`mailto:${SITE.contactEmailPublic}`}
              className="mt-3 inline-block break-all text-sm font-semibold text-accent hover:underline underline-offset-2"
            >
              {SITE.contactEmailPublic}
            </a>
            <p className="mt-4 border-t border-line pt-4 text-[13px] leading-relaxed text-ink-secondary">
              Typical response time is a few business days. Urgent correction
              requests are prioritised.
            </p>
          </div>

          <div className="mt-4 rounded-card border border-line bg-surface p-5">
            <h2 className="text-[13px] font-bold uppercase tracking-[0.07em] text-ink">
              Looking for something else?
            </h2>
            <ul className="mt-2 space-y-2 text-sm">
              <li>
                <Link href="/advertise" className="font-semibold text-accent hover:underline">
                  Advertise with Orindle
                </Link>
              </li>
              <li>
                <Link href="/corrections" className="font-semibold text-accent hover:underline">
                  Corrections policy
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="font-semibold text-accent hover:underline">
                  Privacy Policy
                </Link>
              </li>
            </ul>
          </div>
        </aside>
      </div>

      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Contact", path: "/contact" },
        ])}
      />
    </div>
  );
}
