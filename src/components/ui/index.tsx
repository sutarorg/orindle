import Link from "next/link";
import type { ReactNode } from "react";

/* ---------------- Button ---------------- */

type ButtonVariant = "primary" | "secondary" | "ghost";

const BUTTON_BASE =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-[5px] px-5 text-[14px] font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60";

const BUTTON_VARIANTS: Record<ButtonVariant, string> = {
  primary: "bg-accent text-white hover:bg-accent-strong",
  secondary: "border border-line bg-surface text-ink hover:bg-page",
  ghost: "text-accent hover:bg-accent-soft",
};

interface ButtonProps {
  children: ReactNode;
  variant?: ButtonVariant;
  type?: "button" | "submit" | "reset";
  disabled?: boolean;
  className?: string;
  onClick?: () => void;
}

export function Button({
  children,
  variant = "primary",
  type = "button",
  disabled,
  className = "",
  onClick,
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={`${BUTTON_BASE} ${BUTTON_VARIANTS[variant]} ${className}`}
    >
      {children}
    </button>
  );
}

export function ButtonLink({
  href,
  children,
  variant = "primary",
  className = "",
}: {
  href: string;
  children: ReactNode;
  variant?: ButtonVariant;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={`${BUTTON_BASE} ${BUTTON_VARIANTS[variant]} ${className}`}
    >
      {children}
    </Link>
  );
}

/* ---------------- EmptyState ---------------- */

interface EmptyStateProps {
  title: string;
  description?: string;
  action?: { href: string; label: string };
  tone?: "neutral" | "notice";
  className?: string;
}

export function EmptyState({
  title,
  description,
  action,
  tone = "neutral",
  className = "",
}: EmptyStateProps) {
  const toneClasses =
    tone === "notice"
      ? "border-warning/40 bg-warning-soft"
      : "border-line bg-page/60";
  return (
    <div
      className={`rounded-card border px-5 py-8 text-center sm:px-8 sm:py-10 ${toneClasses} ${className}`}
    >
      <p className="text-[17px] font-semibold leading-snug text-ink sm:text-[18px]">
        {title}
      </p>
      {description && (
        <p className="mx-auto mt-2 max-w-[52ch] text-sm leading-relaxed text-ink-secondary">
          {description}
        </p>
      )}
      {action && (
        <div className="mt-5">
          <ButtonLink href={action.href} variant="secondary">
            {action.label}
          </ButtonLink>
        </div>
      )}
    </div>
  );
}

/* ---------------- Breadcrumbs ---------------- */

export interface Crumb {
  name: string;
  href: string;
}

export function Breadcrumbs({ items }: { items: Crumb[] }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-4">
      <ol className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-[12px] text-ink-muted">
        {items.map((item, i) => {
          const last = i === items.length - 1;
          return (
            <li key={item.href} className="flex items-center gap-1.5">
              {i > 0 && (
                <span aria-hidden="true" className="text-line">
                  /
                </span>
              )}
              {last ? (
                <span aria-current="page" className="text-ink-secondary">
                  {item.name}
                </span>
              ) : (
                <Link
                  href={item.href}
                  className="hover:text-accent hover:underline underline-offset-2"
                >
                  {item.name}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/* ---------------- Category label ---------------- */

export function CategoryLabel({
  slug,
  name,
  className = "",
}: {
  slug: string;
  name: string;
  className?: string;
}) {
  return (
    <Link
      href={`/category/${slug}`}
      className={`inline-flex items-center rounded-[4px] border border-line bg-surface px-2 py-1 text-[11px] font-semibold uppercase tracking-[0.05em] text-ink-secondary transition-colors hover:border-accent hover:text-accent ${className}`}
    >
      {name}
    </Link>
  );
}

/* ---------------- Pagination ---------------- */

interface PaginationProps {
  page: number;
  hasMore: boolean;
  basePath: string;
  query?: Record<string, string>;
}

/**
 * Crawlable, real pagination: each control is a link to an actual URL.
 * Rendered only when data-backed state says there is something to page to.
 */
export function Pagination({ page, hasMore, basePath, query }: PaginationProps) {
  const showPrev = page > 1;
  if (!showPrev && !hasMore) return null;

  function hrefFor(p: number): string {
    const params = new URLSearchParams({ ...(query ?? {}), page: String(p) });
    return `${basePath}?${params.toString()}`;
  }

  return (
    <nav
      aria-label="Pagination"
      className="mt-10 flex items-center justify-between gap-4 border-t border-line pt-6"
    >
      <div>
        {showPrev ? (
          <Link
            href={hrefFor(page - 1)}
            className="inline-flex min-h-11 items-center rounded-[5px] border border-line bg-surface px-4 text-sm font-semibold text-ink hover:bg-page"
          >
            ← Previous
          </Link>
        ) : (
          <span
            aria-hidden="true"
            className="inline-flex min-h-11 items-center rounded-[5px] border border-line bg-page px-4 text-sm font-semibold text-ink-muted opacity-60"
          >
            ← Previous
          </span>
        )}
      </div>
      <p className="text-sm text-ink-secondary" aria-live="polite">
        Page {page}
      </p>
      <div>
        {hasMore ? (
          <Link
            href={hrefFor(page + 1)}
            className="inline-flex min-h-11 items-center rounded-[5px] bg-accent px-4 text-sm font-semibold text-white hover:bg-accent-strong"
          >
            Load more →
          </Link>
        ) : (
          <span
            className="inline-flex min-h-11 items-center rounded-[5px] border border-line bg-page px-4 text-sm font-semibold text-ink-muted"
            aria-disabled="true"
          >
            No more stories
          </span>
        )}
      </div>
    </nav>
  );
}
