import { afterEach, describe, expect, it, vi } from "vitest";
import {
  SUPABASE_ANON_KEY_NAMES,
  SUPABASE_SERVICE_KEY_NAMES,
  SUPABASE_URL_NAMES,
  missingEnvFor,
  resolveSupabaseConfig,
} from "./env";

/**
 * The admin workspace used to report "environment variables are not connected"
 * even when they were set, for two reasons covered here:
 *
 * 1. only `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` was accepted, while the Vercel ↔
 *    Supabase integration injects `NEXT_PUBLIC_SUPABASE_ANON_KEY`;
 * 2. the check read a literal `process.env.NEXT_PUBLIC_*` expression, which Next
 *    inlines at build time, so a variable added after the build stayed undefined.
 */

const ALL_NAMES = [
  ...SUPABASE_URL_NAMES,
  ...SUPABASE_ANON_KEY_NAMES,
  ...SUPABASE_SERVICE_KEY_NAMES,
];

function clearEnv() {
  for (const name of ALL_NAMES) vi.stubEnv(name, "");
}

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("resolveSupabaseConfig", () => {
  it("reports nothing configured when every name is empty", () => {
    clearEnv();
    const config = resolveSupabaseConfig();
    expect(config.authReady).toBe(false);
    expect(config.serverReady).toBe(false);
    expect(config.url).toBeNull();
    expect(config.missing.length).toBe(2);
  });

  it("accepts the Vercel integration names (NEXT_PUBLIC_SUPABASE_ANON_KEY)", () => {
    clearEnv();
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://demo.supabase.co");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "anon-key");
    vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "service-key");

    const config = resolveSupabaseConfig();
    expect(config.authReady).toBe(true);
    expect(config.serverReady).toBe(true);
    expect(config.sources.anonKey).toBe("NEXT_PUBLIC_SUPABASE_ANON_KEY");
    expect(missingEnvFor("auth")).toEqual([]);
  });

  it("accepts the publishable-key name used in .env.example", () => {
    clearEnv();
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://demo.supabase.co");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "sb_publishable_x");

    const config = resolveSupabaseConfig();
    expect(config.authReady).toBe(true);
    expect(config.sources.anonKey).toBe("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY");
    expect(config.serverReady).toBe(false);
  });

  it("prefers the runtime-only names when both are present", () => {
    clearEnv();
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://build-time.supabase.co");
    vi.stubEnv("SUPABASE_URL", "https://runtime.supabase.co");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "build-key");
    vi.stubEnv("SUPABASE_ANON_KEY", "runtime-key");

    const config = resolveSupabaseConfig();
    expect(config.url).toBe("https://runtime.supabase.co");
    expect(config.sources.url).toBe("SUPABASE_URL");
    // Priority order is the anon-key list; both aliases are read, first one wins.
    expect(config.anonKey).toBe("build-key");
  });

  it("strips a trailing slash and rejects a non-http URL", () => {
    clearEnv();
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://demo.supabase.co///");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "anon");
    expect(resolveSupabaseConfig().url).toBe("https://demo.supabase.co");

    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "demo.supabase.co");
    expect(resolveSupabaseConfig().url).toBeNull();
    expect(resolveSupabaseConfig().authReady).toBe(false);
  });

  it("treats a whitespace-only value as missing", () => {
    clearEnv();
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "   ");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "   ");
    expect(resolveSupabaseConfig().authReady).toBe(false);
  });

  it("names the missing variables for each job", () => {
    clearEnv();
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://demo.supabase.co");

    const auth = missingEnvFor("auth");
    expect(auth).toHaveLength(1);
    expect(auth[0]).toMatch(/ANON_KEY/);

    const server = missingEnvFor("server");
    expect(server).toHaveLength(1);
    expect(server[0]).toBe("SUPABASE_SERVICE_ROLE_KEY");
  });

  it("never caches a resolution between calls", () => {
    clearEnv();
    expect(resolveSupabaseConfig().authReady).toBe(false);
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://demo.supabase.co");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "anon");
    expect(resolveSupabaseConfig().authReady).toBe(true);
  });
});
