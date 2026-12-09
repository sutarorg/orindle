import "server-only";

/**
 * Environment resolution for Supabase.
 *
 * Two real-world failure modes are handled here, because both present identically
 * as "the environment variables are not connected" on `/admin`:
 *
 * 1. **Name mismatch.** Supabase's own dashboard now says "publishable key", the
 *    Vercel↔Supabase integration injects `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and older
 *    projects have `SUPABASE_ANON_KEY`. Any of those is the same key, so all the
 *    documented aliases are accepted.
 * 2. **Build-time inlining.** Next.js replaces the literal text
 *    `process.env.NEXT_PUBLIC_SUPABASE_URL` with the value captured at *build*
 *    time. A variable added on the host after that build stays `undefined` in the
 *    running deployment even though the dashboard lists it. Reading through a
 *    dynamic key (`process.env[name]`) is not inlined, so the value is picked up
 *    from the runtime environment instead.
 *
 * Nothing here is cached at module scope: resolution happens per call so a restart
 * or a new deployment is reflected immediately, and so tests can change `process.env`.
 */

function read(name: string): string | undefined {
  const source = process.env as Record<string, string | undefined>;
  // Dynamic access on purpose — see (2) above. Do not "simplify" to a literal.
  const value = source[name];
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

function firstOf(names: readonly string[]): {
  value: string | null;
  source: string | null;
} {
  for (const name of names) {
    const value = read(name);
    if (value) return { value, source: name };
  }
  return { value: null, source: null };
}

/** Accepted variable names, in priority order. Names only — never values. */
export const SUPABASE_URL_NAMES = [
  "SUPABASE_URL",
  "NEXT_PUBLIC_SUPABASE_URL",
] as const;
export const SUPABASE_ANON_KEY_NAMES = [
  "NEXT_PUBLIC_SUPABASE_ANON_KEY",
  "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
  "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY",
  "SUPABASE_ANON_KEY",
  "SUPABASE_PUBLISHABLE_KEY",
] as const;
export const SUPABASE_SERVICE_KEY_NAMES = [
  "SUPABASE_SERVICE_ROLE_KEY",
  "SUPABASE_SERVICE_KEY",
  "SUPABASE_SECRET_KEY",
] as const;

export interface SupabaseConfig {
  url: string | null;
  anonKey: string | null;
  serviceRoleKey: string | null;
  /** The variable name each value came from, for a truthful diagnostics panel. */
  sources: {
    url: string | null;
    anonKey: string | null;
    serviceRoleKey: string | null;
  };
  /** True when a URL and an anon/publishable key are both present. */
  authReady: boolean;
  /** True when a URL and the service-role key are both present. */
  serverReady: boolean;
  /** Human-readable names that are still missing, e.g. ["SUPABASE_URL"]. */
  missing: string[];
}

function normaliseUrl(value: string | null): string | null {
  if (!value) return null;
  if (!/^https?:\/\//i.test(value)) return null;
  return value.replace(/\/+$/, "");
}

export function resolveSupabaseConfig(): SupabaseConfig {
  const url = firstOf(SUPABASE_URL_NAMES);
  const anon = firstOf(SUPABASE_ANON_KEY_NAMES);
  const service = firstOf(SUPABASE_SERVICE_KEY_NAMES);

  const normalisedUrl = normaliseUrl(url.value);
  const missing: string[] = [];
  if (!normalisedUrl) missing.push(SUPABASE_URL_NAMES.join(" | "));
  if (!anon.value)
    missing.push(SUPABASE_ANON_KEY_NAMES.slice(0, 2).join(" | "));

  return {
    url: normalisedUrl,
    anonKey: anon.value,
    serviceRoleKey: service.value,
    sources: {
      url: normalisedUrl ? url.source : null,
      anonKey: anon.source,
      serviceRoleKey: service.source,
    },
    authReady: Boolean(normalisedUrl && anon.value),
    serverReady: Boolean(normalisedUrl && service.value),
    missing,
  };
}

/**
 * Names that are missing for a *specific* job, so a setup screen can say exactly
 * which variable to add instead of listing every possibility.
 */
export function missingEnvFor(job: "auth" | "server"): string[] {
  const config = resolveSupabaseConfig();
  const missing: string[] = [];
  if (!config.url) missing.push("NEXT_PUBLIC_SUPABASE_URL (or SUPABASE_URL)");
  if (job === "auth" && !config.anonKey) {
    missing.push(
      "NEXT_PUBLIC_SUPABASE_ANON_KEY (or NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY)",
    );
  }
  if (job === "server" && !config.serviceRoleKey) {
    missing.push("SUPABASE_SERVICE_ROLE_KEY");
  }
  return missing;
}

let warned = false;

/**
 * One structured server log line naming what is missing — the fastest way to see
 * why a deployment is in setup mode. Names only; values are never logged.
 */
export function logMissingEnvironment(job: "auth" | "server"): void {
  if (warned) return;
  const missing = missingEnvFor(job);
  if (missing.length === 0) return;
  warned = true;
  console.warn(
    `[orindle] supabase ${job} environment incomplete — missing: ${missing.join(", ")}. ` +
      "Accepted names are listed in .env.example. NEXT_PUBLIC_* values are captured at build time, " +
      "so a new variable requires a redeploy.",
  );
}
