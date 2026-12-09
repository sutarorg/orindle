"use client";

import { useRouter } from "next/navigation";
import { useTransition, useState, type FormEvent } from "react";

interface SearchFormProps {
  initialQuery?: string;
  autoFocus?: boolean;
}

/** Search input with loading state; navigates to /search?q=… (real route/state). */
export default function SearchForm({ initialQuery = "", autoFocus }: SearchFormProps) {
  const router = useRouter();
  const [query, setQuery] = useState(initialQuery);
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    const trimmed = query.trim();
    if (trimmed.length > 200) {
      setError("Search queries are limited to 200 characters.");
      return;
    }
    setError(null);
    if (!trimmed) {
      setError("Enter a word or phrase to search for.");
      return;
    }
    startTransition(() => {
      router.push(`/search?q=${encodeURIComponent(trimmed)}`);
    });
  }

  return (
    <form onSubmit={onSubmit} role="search" noValidate>
      <label
        htmlFor="site-search"
        className="block text-[13px] font-semibold text-ink"
      >
        Search Orindle News
      </label>
      <div className="mt-2 flex gap-2">
        <input
          id="site-search"
          type="search"
          name="q"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          autoFocus={autoFocus}
          maxLength={200}
          placeholder="e.g. small business automation"
          className="field-input flex-1"
          aria-describedby={error ? "search-error" : "search-hint"}
          aria-invalid={error ? true : undefined}
        />
        <button
          type="submit"
          disabled={isPending}
          className="inline-flex min-h-11 items-center justify-center rounded-[5px] bg-accent px-5 text-sm font-semibold text-white transition-colors hover:bg-accent-strong disabled:opacity-60"
        >
          {isPending ? "Searching…" : "Search"}
        </button>
      </div>
      {error ? (
        <p id="search-error" role="alert" className="mt-2 text-sm font-medium text-error">
          {error}
        </p>
      ) : (
        <p id="search-hint" className="mt-2 text-[13px] text-ink-muted">
          Results include published stories only. Query pages are excluded from search
          engine indexing.
        </p>
      )}
    </form>
  );
}
