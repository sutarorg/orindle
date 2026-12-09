import "server-only";

/**
 * Redirect sanitisers.
 *
 * A `?next=` value arrives from the URL, so it is attacker-controlled. Only
 * same-deployment, admin-scoped paths are accepted; anything else falls back to
 * the workspace root. This is what prevents an open redirect after sign-in
 * (`?next=https://evil.example`, `?next=//evil.example`, `?next=/\evil.example`).
 */

export function safeAdminRedirect(value: string | null | undefined): string {
  return safeInternalRedirect(value, "/admin", "/admin");
}

export function safeAdvertiserRedirect(
  value: string | null | undefined,
): string {
  return safeInternalRedirect(value, "/advertiser", "/advertiser");
}

function safeInternalRedirect(
  value: string | null | undefined,
  prefix: string,
  fallback: string,
): string {
  if (typeof value !== "string") return fallback;
  const candidate = value.trim();
  if (candidate.length === 0 || candidate.length > 512) return fallback;

  // Must be a rooted path on this origin…
  if (!candidate.startsWith("/")) return fallback;
  // …not protocol-relative (`//host`), not backslash-escaped (`/\host`),
  // and not an absolute URL smuggled after the prefix.
  if (candidate.startsWith("//") || candidate.includes("\\")) return fallback;
  if (candidate.includes("://")) return fallback;
  // Control characters and whitespace tricks.
  if (/[\u0000-\u001f\u007f\s]/.test(candidate)) return fallback;

  const [path] = candidate.split(/[?#]/);
  if (path !== prefix && !path.startsWith(`${prefix}/`)) return fallback;

  return candidate;
}
