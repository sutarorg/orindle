const DATE_OPTIONS: Intl.DateTimeFormatOptions = {
  year: "numeric",
  month: "long",
  day: "numeric",
  timeZone: "UTC",
};

const SHORT_DATE_OPTIONS: Intl.DateTimeFormatOptions = {
  year: "numeric",
  month: "short",
  day: "numeric",
  timeZone: "UTC",
};

/** "8 December 2026" — stable across server/client because UTC is pinned. */
export function formatDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-GB", DATE_OPTIONS);
}

/** "8 Dec 2026" — compact metadata form. */
export function formatShortDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-GB", SHORT_DATE_OPTIONS);
}

/** ISO date without time — for <time datetime>. */
export function isoDate(iso: string): string {
  return iso.slice(0, 10);
}

const AVERAGE_WORDS_PER_MINUTE = 220;

/** Reading time from plain text; minimum 1 minute. */
export function readingTimeFromText(text: string): number {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / AVERAGE_WORDS_PER_MINUTE));
}

/** Concatenate a structured article body into plain text (excerpts, reading time, RSS). */
export function bodyToPlainText(
  body: Array<{ type: string; [k: string]: unknown }>,
): string {
  const parts: string[] = [];
  for (const block of body) {
    switch (block.type) {
      case "paragraph":
      case "heading":
        parts.push(String(block.text ?? ""));
        break;
      case "quote":
        parts.push(String(block.text ?? ""));
        break;
      case "list":
        parts.push((block.items as string[] | undefined)?.join(" ") ?? "");
        break;
      case "code":
        parts.push(String(block.code ?? ""));
        break;
      default:
        break;
    }
  }
  return parts.join(" ");
}

/** First paragraph text used as an excerpt when no dek exists. */
export function firstParagraph(body: Array<{ type: string; [k: string]: unknown }>): string {
  const p = body.find((b) => b.type === "paragraph");
  return p ? String(p.text ?? "") : "";
}

/** Escape text for XML feeds and JSON-LD strings. */
export function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

/** Strip HTML tags — safety net when building plain-text excerpts. */
export function stripTags(value: string): string {
  return value.replace(/<[^>]*>/g, "");
}

export function truncate(value: string, max = 160): string {
  const clean = value.trim().replace(/\s+/g, " ");
  if (clean.length <= max) return clean;
  return clean.slice(0, max - 1).replace(/\s+\S*$/, "") + "…";
}
