import { describe, expect, it } from "vitest";
import { safeAdminRedirect, safeAdvertiserRedirect } from "./redirects";

describe("safeAdminRedirect", () => {
  it("keeps admin paths, including query strings", () => {
    expect(safeAdminRedirect("/admin")).toBe("/admin");
    expect(safeAdminRedirect("/admin/articles")).toBe("/admin/articles");
    expect(safeAdminRedirect("/admin/articles?q=rails&page=2")).toBe(
      "/admin/articles?q=rails&page=2",
    );
    expect(safeAdminRedirect("/admin/ai-studio#prompt")).toBe(
      "/admin/ai-studio#prompt",
    );
  });

  it("falls back for missing or empty values", () => {
    expect(safeAdminRedirect(undefined)).toBe("/admin");
    expect(safeAdminRedirect(null)).toBe("/admin");
    expect(safeAdminRedirect("")).toBe("/admin");
    expect(safeAdminRedirect("   ")).toBe("/admin");
  });

  it("rejects absolute and protocol-relative URLs", () => {
    expect(safeAdminRedirect("https://evil.example/admin")).toBe("/admin");
    expect(safeAdminRedirect("//evil.example/admin")).toBe("/admin");
    expect(safeAdminRedirect("/\\evil.example")).toBe("/admin");
    expect(safeAdminRedirect("javascript:alert(1)")).toBe("/admin");
  });

  it("rejects paths outside the admin workspace", () => {
    expect(safeAdminRedirect("/advertiser")).toBe("/admin");
    expect(safeAdminRedirect("/")).toBe("/admin");
    expect(safeAdminRedirect("/administer")).toBe("/admin");
    expect(safeAdminRedirect("/api/admin/editorial/import")).toBe("/admin");
  });

  it("rejects control characters and whitespace tricks", () => {
    expect(safeAdminRedirect("/admin\nLocation: https://evil.example")).toBe(
      "/admin",
    );
    expect(safeAdminRedirect("/admin articles")).toBe("/admin");
  });

  it("rejects over-long values", () => {
    expect(safeAdminRedirect(`/admin/${"a".repeat(600)}`)).toBe("/admin");
  });
});

describe("safeAdvertiserRedirect", () => {
  it("keeps advertiser paths and rejects everything else", () => {
    expect(safeAdvertiserRedirect("/advertiser/billing")).toBe(
      "/advertiser/billing",
    );
    expect(safeAdvertiserRedirect("/admin")).toBe("/advertiser");
    expect(safeAdvertiserRedirect("//evil.example")).toBe("/advertiser");
    expect(safeAdvertiserRedirect(undefined)).toBe("/advertiser");
  });
});
