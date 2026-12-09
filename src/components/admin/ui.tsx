import type { ReactNode } from "react";
import { SECTIONS, type SectionKey } from "./sections";

/** Shared admin presentation primitives. Server-renderable, no client state. */

export function Card({
  title,
  subtitle,
  children,
  actions,
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <section className="admin-card">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="admin-section-title">{title}</h2>
          {subtitle ? <p className="admin-subtitle">{subtitle}</p> : null}
        </div>
        {actions}
      </div>
      {children}
    </section>
  );
}

export function Empty({ title, body }: { title: string; body: string }) {
  return (
    <div className="admin-empty">
      <strong>{title}</strong>
      <p>{body}</p>
    </div>
  );
}

export interface MetricItem {
  label: string;
  value: string;
  detail: string;
  tone?: "default" | "attention";
}

export function Metrics({ items }: { items: MetricItem[] }) {
  return (
    <div className="admin-metrics">
      {items.map((item) => (
        <div className="admin-card admin-metric" key={item.label}>
          <span className="admin-metric-label">{item.label}</span>
          <strong className={item.tone === "attention" ? "text-ink-secondary" : undefined}>
            {item.value}
          </strong>
          <small>{item.detail}</small>
        </div>
      ))}
    </div>
  );
}

export function Rules({ items }: { items: Array<[string, string]> }) {
  return (
    <div className="admin-space">
      {items.map(([label, value]) => (
        <div className="admin-rule" key={label}>
          <strong>{label}</strong>
          <span>{value}</span>
        </div>
      ))}
    </div>
  );
}

export function PageHead({
  section,
  description,
  status,
}: {
  section: SectionKey;
  description: string;
  status?: string;
}) {
  return (
    <div className="admin-page-head">
      <div>
        <div className="admin-eyebrow">ORINDLE / WORKSPACE</div>
        <h1 className="admin-heading">{SECTIONS.find((s) => s.key === section)?.label}</h1>
        <p className="admin-description">{description}</p>
      </div>
      {status ? <span className="admin-chip">{status}</span> : null}
    </div>
  );
}

export function DataTable({
  columns,
  rows,
  caption,
}: {
  columns: string[];
  rows: Array<Array<ReactNode>>;
  caption: string;
}) {
  return (
    <div className="mt-4 overflow-x-auto">
      <table className="w-full min-w-[560px] border-collapse text-left text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr>
            {columns.map((column) => (
              <th
                key={column}
                scope="col"
                className="border-b border-line pb-2 pr-4 text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-muted"
              >
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr key={index} className="border-b border-line/70">
              {row.map((cell, cellIndex) => (
                <td key={cellIndex} className="py-2.5 pr-4 align-top text-ink-secondary">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function money(cents: number, currency = "USD"): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: cents % 100 === 0 ? 0 : 2,
  }).format(cents / 100);
}

export function dateTime(value: string | null): string {
  if (!value) return "—";
  return `${value.slice(0, 16).replace("T", " ")} UTC`;
}
