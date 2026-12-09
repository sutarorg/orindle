"use client";

import Link from "next/link";
import { useEffect } from "react";

/**
 * Global error boundary — explains what happened and offers real recovery.
 * `error` and `reset` come from Next.js; never shown in normal operation.
 */
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // In production this is where Stage 4 can wire error reporting.
    console.error("Orindle page error:", error);
  }, [error]);

  return (
    <div className="flex justify-center px-4 py-16 md:px-6 md:py-24">
      <div className="w-full max-w-[560px] text-center">
        <p className="text-[13px] font-bold uppercase tracking-[0.1em] text-error">
          Something went wrong
        </p>
        <h1 className="mt-3 text-[28px] font-bold leading-tight tracking-tight text-ink md:text-[34px]">
          We hit a problem loading this page
        </h1>
        <p className="mx-auto mt-4 max-w-[48ch] text-[15px] leading-relaxed text-ink-secondary">
          The error has been logged. Try again — if it keeps happening, our{" "}
          <Link href="/contact" className="font-semibold text-accent hover:underline">
            contact page
          </Link>{" "}
          reaches the team directly.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => reset()}
            className="inline-flex min-h-11 items-center rounded-[5px] bg-accent px-5 text-sm font-semibold text-white hover:bg-accent-strong"
          >
            Try again
          </button>
          <Link
            href="/"
            className="inline-flex min-h-11 items-center rounded-[5px] border border-line bg-surface px-5 text-sm font-semibold text-ink hover:bg-page"
          >
            Go home
          </Link>
        </div>
        {error.digest && (
          <p className="mt-6 text-[12px] text-ink-muted">
            Reference: {error.digest}
          </p>
        )}
      </div>
    </div>
  );
}
