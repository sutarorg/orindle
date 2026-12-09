import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { EMPTY_CONTEXT } from "@/lib/editorial/context";

/**
 * The Master Prompt must be available even when the editorial database cannot be
 * read. Previously the route answered 503 and AI Studio showed "Master Prompt
 * unavailable", which looked identical to a deployment with no environment
 * variables at all. These tests pin the current behaviour: the prompt always
 * comes back, flagged `degraded` when the archive is out of reach.
 */

const state = vi.hoisted(() => ({
  user: null as { id: string; email: string | null } | null,
  admin: true,
  load: null as null | (() => Promise<unknown>),
}));

vi.mock("@/lib/server/auth", () => ({
  getSessionUser: async () => state.user,
  hasRole: async () => state.admin,
}));

vi.mock("@/lib/editorial/context", async () => {
  const actual = await vi.importActual<
    typeof import("@/lib/editorial/context")
  >("@/lib/editorial/context");
  return {
    ...actual,
    loadPromptContext: async () => {
      if (state.load) return state.load();
      return actual.EMPTY_CONTEXT;
    },
  };
});

import { GET } from "./route";

const URL_UNDER_TEST = "https://orindle.test/api/admin/editorial/master-prompt";

function request() {
  return new Request(URL_UNDER_TEST, {
    headers: { "x-forwarded-for": "10.0.0.9" },
  }) as never;
}

beforeEach(() => {
  state.user = { id: "admin-1", email: "owner@orindle.test" };
  state.admin = true;
  state.load = null;
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("GET /api/admin/editorial/master-prompt", () => {
  it("rejects a signed-out request", async () => {
    state.user = null;
    const response = await GET(request());
    expect(response.status).toBe(401);
    expect(response.headers.get("cache-control")).toBe("no-store");
  });

  it("rejects a signed-in non-admin", async () => {
    state.admin = false;
    const response = await GET(request());
    expect(response.status).toBe(403);
  });

  it("still serves the bundled prompt when no database is configured", async () => {
    const response = await GET(request());
    expect(response.status).toBe(200);

    const payload = (await response.json()) as {
      prompt: string;
      degraded: string | null;
      storageReady: boolean;
      counts: { archive: number };
    };

    expect(payload.degraded).toBe("not_configured");
    expect(payload.storageReady).toBe(false);
    expect(payload.prompt).toContain("# ORINDLE NEWS — MASTER PROMPT");
    expect(payload.prompt.length).toBeGreaterThan(1000);
    expect(payload.counts.archive).toBe(0);
  });

  it("flags an unreachable archive instead of returning an error", async () => {
    state.load = async () => {
      throw new Error("editorial context unavailable");
    };

    const response = await GET(request());
    expect(response.status).toBe(200);
    const payload = (await response.json()) as {
      degraded: string | null;
      prompt: string;
    };
    expect(payload.degraded).toBe("context_unavailable");
    expect(payload.prompt).toContain("# ORINDLE NEWS — MASTER PROMPT");
  });

  it("is not degraded for a configured but empty archive", async () => {
    state.load = async () => ({ ...EMPTY_CONTEXT, configured: true });
    const response = await GET(request());
    const payload = (await response.json()) as { degraded: string | null };
    expect(payload.degraded).toBeNull();
  });
});
