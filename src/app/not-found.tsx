import Link from "next/link";
import PublicShell from "@/components/layout/PublicShell";

/** Branded 404 — always inside the Orindle shell (root layout). */
export default function NotFound() {
  return (
    <PublicShell><div className="flex justify-center px-4 py-16 md:px-6 md:py-24">
      <div className="w-full max-w-[560px] text-center">
        <p className="text-[13px] font-bold uppercase tracking-[0.1em] text-accent">
          404 — page not found
        </p>
        <h1 className="mt-3 text-[28px] font-bold leading-tight tracking-tight text-ink md:text-[36px]">
          That page doesn&apos;t exist
        </h1>
        <p className="mx-auto mt-4 max-w-[46ch] text-[15px] leading-relaxed text-ink-secondary">
          The address may be mistyped, or the page may have moved. Nothing is
          broken — let&apos;s get you back to reading.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link
            href="/"
            className="inline-flex min-h-11 items-center rounded-[5px] bg-accent px-5 text-sm font-semibold text-white hover:bg-accent-strong"
          >
            Go home
          </Link>
          <Link
            href="/news"
            className="inline-flex min-h-11 items-center rounded-[5px] border border-line bg-surface px-5 text-sm font-semibold text-ink hover:bg-page"
          >
            Browse Latest News
          </Link>
          <Link
            href="/search"
            className="inline-flex min-h-11 items-center rounded-[5px] border border-line bg-surface px-5 text-sm font-semibold text-ink hover:bg-page"
          >
            Search
          </Link>
        </div>
      </div>
    </div></PublicShell>
  );
}
