"use client";

import { useEffect, useRef, useState } from "react";

interface ShareActionsProps {
  title: string;
  path: string; // e.g. /articles/my-slug (relative; resolved against location)
}

/**
 * Real share actions: copy-to-clipboard with truthful feedback, plus genuine
 * share intents to X, Facebook and LinkedIn (no backend required).
 */
export default function ShareActions({ title, path }: ShareActionsProps) {
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  async function copyLink() {
    setError(false);
    try {
      const url = new URL(path, window.location.origin).toString();
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
      } else {
        throw new Error("Clipboard unavailable");
      }
      setCopied(true);
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => setCopied(false), 2500);
    } catch {
      setError(true);
    }
  }

  const encodedUrl = () =>
    typeof window === "undefined"
      ? ""
      : encodeURIComponent(new URL(path, window.location.origin).toString());
  const encodedTitle = encodeURIComponent(title);

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-[12px] font-semibold uppercase tracking-[0.06em] text-ink-muted">
        Share
      </span>
      <button
        type="button"
        onClick={copyLink}
        className="inline-flex min-h-11 items-center gap-1.5 rounded-[5px] border border-line bg-surface px-3.5 text-[13px] font-semibold text-ink hover:bg-page"
        aria-live="polite"
      >
        {copied ? (
          <>
            <svg aria-hidden="true" width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-success">
              <path d="M3 8.5l3.5 3.5L13 5" />
            </svg>
            Link copied
          </>
        ) : (
          <>
            <svg aria-hidden="true" width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
              <rect x="5.5" y="5.5" width="8" height="8" rx="1.5" />
              <path d="M10.5 5.5v-2a1.5 1.5 0 0 0-1.5-1.5H4A1.5 1.5 0 0 0 2.5 3.5V9A1.5 1.5 0 0 0 4 10.5h2" />
            </svg>
            Copy link
          </>
        )}
      </button>

      {error && (
        <span role="alert" className="text-[12px] font-medium text-error">
          Couldn&apos;t access the clipboard — copy the address bar instead.
        </span>
      )}

      <a
        href={`https://x.com/intent/tweet?text=${encodedTitle}&url=${encodedUrl()}`}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex min-h-11 items-center rounded-[5px] border border-line bg-surface px-3.5 text-[13px] font-semibold text-ink hover:bg-page"
      >
        Share on X
      </a>
      <a
        href={`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl()}`}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex min-h-11 items-center rounded-[5px] border border-line bg-surface px-3.5 text-[13px] font-semibold text-ink hover:bg-page"
      >
        Facebook
      </a>
      <a
        href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl()}`}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex min-h-11 items-center rounded-[5px] border border-line bg-surface px-3.5 text-[13px] font-semibold text-ink hover:bg-page"
      >
        LinkedIn
      </a>
    </div>
  );
}
