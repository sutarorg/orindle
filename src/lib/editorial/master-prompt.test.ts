import { describe, expect, it } from "vitest";
import {
  ARCHIVE_CONTEXT_LIMIT,
  ARTICLES_PER_BATCH,
  DEFAULT_EDITORIAL_RULES,
  MAX_GENERATED_IMAGES_PER_SESSION,
  buildMasterPrompt,
  type MasterPromptContext,
} from "./master-prompt";

const base: MasterPromptContext = {
  generatedAt: new Date("2026-12-09T10:30:00.000Z"),
  activeVersion: null,
  archive: [],
  recentBatches: [],
  draftQueue: [],
  editorialMemory: [],
  coverageGaps: [],
};

describe("buildMasterPrompt", () => {
  it("stamps the exact execution time so a run cannot be stale", () => {
    const { prompt, generatedAt } = buildMasterPrompt(base);
    expect(generatedAt).toBe("2026-12-09T10:30:00.000Z");
    expect(prompt).toContain("Execution timestamp: 2026-12-09T10:30:00.000Z");
  });

  it("uses the stored template body and reports its version", () => {
    const { prompt, version, updatedAt } = buildMasterPrompt({
      ...base,
      activeVersion: {
        version: 7,
        body: "STORED RULES BODY",
        updatedAt: "2026-12-01T08:00:00.000Z",
      },
    });
    expect(version).toBe(7);
    expect(updatedAt).toBe("2026-12-01T08:00:00.000Z");
    expect(prompt).toContain("STORED RULES BODY");
    expect(prompt).toContain("Active prompt version: v7");
    expect(prompt).not.toContain(DEFAULT_EDITORIAL_RULES);
  });

  it("falls back to the default rules and says so when no version exists", () => {
    const { prompt, version } = buildMasterPrompt(base);
    expect(version).toBeNull();
    expect(prompt).toContain(DEFAULT_EDITORIAL_RULES);
    expect(prompt).toContain("default rules (no stored version)");
  });

  it("always requires exactly ten packages and the media limit", () => {
    const { prompt } = buildMasterPrompt(base);
    expect(ARTICLES_PER_BATCH).toBe(10);
    expect(MAX_GENERATED_IMAGES_PER_SESSION).toBe(10);
    expect(prompt).toContain("Produce exactly 10 complete article packages");
    expect(prompt).toContain(`Maximum ${MAX_GENERATED_IMAGES_PER_SESSION} generated images per AI session`);
    expect(prompt).toContain("exactly 10 article packages");
  });

  it("appends the published archive with slugs, keywords and clusters", () => {
    const { prompt, counts } = buildMasterPrompt({
      ...base,
      archive: [
        {
          title: "Model releases and the limits of benchmarks",
          slug: "model-releases-benchmark-limits",
          category: "AI & Technology",
          primaryKeyword: "ai benchmarks",
          topicCluster: "ai-evaluation",
          publishedAt: "2026-11-20T09:00:00.000Z",
        },
      ],
    });
    expect(counts.archive).toBe(1);
    expect(prompt).toContain("model-releases-benchmark-limits");
    expect(prompt).toContain("keyword: ai benchmarks");
    expect(prompt).toContain("cluster: ai-evaluation");
    expect(prompt).toContain("published: 2026-11-20");
  });

  it("caps the archive at the context limit and says how many were omitted", () => {
    const archive = Array.from({ length: ARCHIVE_CONTEXT_LIMIT + 5 }, (_, i) => ({
      title: `Article ${i}`,
      slug: `article-${i}`,
      category: "AI & Technology",
      primaryKeyword: `keyword-${i}`,
      topicCluster: "cluster",
      publishedAt: null,
    }));
    const { prompt, counts } = buildMasterPrompt({ ...base, archive });
    expect(counts.archive).toBe(ARCHIVE_CONTEXT_LIMIT + 5);
    expect(prompt).toContain("(5 older entries omitted.)");
    expect(prompt).not.toContain("slug: article-405");
  });

  it("includes draft queue, batches, memory and coverage gaps", () => {
    const { prompt } = buildMasterPrompt({
      ...base,
      recentBatches: [
        { id: "b1", createdAt: "2026-12-08T07:00:00.000Z", articleCount: 10, status: "imported" },
      ],
      draftQueue: [
        { title: "Draft one", slug: "draft-one", status: "draft", updatedAt: "2026-12-08T09:00:00.000Z" },
      ],
      editorialMemory: [
        { title: "Draft one", topicCluster: "ai-evaluation", primaryKeyword: "evals", createdAt: "2026-12-08T07:00:00.000Z" },
      ],
      coverageGaps: [
        { category: "AI & Technology", published: 9, drafts: 2, share: 0.75 },
        { category: "Marketing & E-commerce", published: 1, drafts: 0, share: 0.083 },
      ],
    });
    expect(prompt).toContain("10 articles · status: imported");
    expect(prompt).toContain("“Draft one” (draft-one)");
    expect(prompt).toContain("cluster: ai-evaluation · keyword: evals");
    expect(prompt).toContain("AI & Technology: 9 published, 2 in draft queue (75.0%");
    expect(prompt).toContain("Marketing & E-commerce: 1 published");
  });

  it("states explicitly when a context section is empty", () => {
    const { prompt } = buildMasterPrompt(base);
    expect(prompt).toContain("## Published archive (0 articles — do not repeat these topics)\nNone recorded yet.");
    expect(prompt).toContain("## Draft queue (0)\nNone recorded yet.");
  });

  it("honours a configured media limit instead of the default", () => {
    const { prompt } = buildMasterPrompt({ ...base, maxGeneratedImagesPerSession: 4 });
    expect(prompt).toContain("Maximum 4 generated images per AI session");
  });

  it("contains the citation and date-integrity requirements", () => {
    const { prompt } = buildMasterPrompt(base);
    expect(prompt).toMatch(/cite original sources/i);
    expect(prompt).toMatch(/Distinguish the date the underlying event occurred/i);
    expect(prompt).toContain("\"byline\": \"Orindle Editorial Team\"");
  });
});
