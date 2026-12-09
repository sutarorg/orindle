/**
 * Orindle Master Prompt composition.
 *
 * The Master Prompt is the single instruction document the owner copies into an
 * external research agent. It is *contextual*: the static editorial rules are
 * stored and versioned in Supabase (`prompt_templates`), while the archive,
 * recent batches, draft queue, editorial memory, coverage gaps and the exact
 * execution timestamp are appended at copy time so a run can never duplicate an
 * existing article.
 *
 * Pure and deterministic (except the injected date), so it is unit-testable.
 */

export const MAX_GENERATED_IMAGES_PER_SESSION = 10;
export const ARTICLES_PER_BATCH = 10;

export interface ArchiveEntry {
  title: string;
  slug: string;
  category: string;
  primaryKeyword: string;
  topicCluster: string;
  publishedAt: string | null;
}

export interface BatchEntry {
  id: string;
  createdAt: string;
  articleCount: number;
  status: string;
}

export interface DraftEntry {
  title: string;
  slug: string;
  status: string;
  updatedAt: string;
}

export interface MemoryEntry {
  title: string;
  topicCluster: string;
  primaryKeyword: string;
  createdAt: string;
}

export interface CoverageGap {
  category: string;
  published: number;
  drafts: number;
  share: number;
}

export interface PromptVersion {
  version: number;
  body: string;
  updatedAt: string;
}

export interface MasterPromptContext {
  generatedAt: Date;
  /** Active row from prompt_templates; null when the editable body is missing. */
  activeVersion: PromptVersion | null;
  archive: ArchiveEntry[];
  recentBatches: BatchEntry[];
  draftQueue: DraftEntry[];
  editorialMemory: MemoryEntry[];
  coverageGaps: CoverageGap[];
  maxGeneratedImagesPerSession?: number;
}

export interface BuiltMasterPrompt {
  prompt: string;
  version: number | null;
  updatedAt: string | null;
  generatedAt: string;
  counts: {
    archive: number;
    batches: number;
    drafts: number;
    memory: number;
    categories: number;
  };
}

const ISO = (date: Date | string) =>
  typeof date === "string" ? date : date.toISOString();

/** Fallback rules used only until a stored template exists. Never silently empty. */
export const DEFAULT_EDITORIAL_RULES = `You are the research and writing agent for Orindle News, an independent publication covering AI & technology, software & productivity, entrepreneurship, marketing & e-commerce, and the future of work.

Non-negotiable rules:
1. Research live web trends at the time of this run. Do not reuse topics from the archive, draft queue or editorial memory below.
2. Produce exactly ${ARTICLES_PER_BATCH} complete article packages. Outlines, summaries and "coming soon" placeholders are rejected by the importer.
3. Every package must cite original sources with a working URL, publisher, publication date, access date and the specific claim each source supports.
4. Distinguish the date the underlying event occurred from the article's publication date. Never present an old event as new.
5. Write in plain, precise English. No hype, no invented statistics, no fabricated quotes, no unverified claims.
6. Use images only when they are editorially useful. You may generate at most ${MAX_GENERATED_IMAGES_PER_SESSION} images per session; fewer is normal, and zero is acceptable.
7. Return one JSON bundle matching the import schema shown at the end. Do not add commentary outside the JSON.
8. Drafts only: the importer creates drafts for human review. Never mark content as published.`;

/** Canonical JSON bundle contract, documented in DATA_CONTRACTS.md. */
export const IMPORT_SCHEMA_SUMMARY = `{
  "articles": [ /* exactly ${ARTICLES_PER_BATCH} items */ {
    "title": "string (5-180)",
    "slug": "lowercase-hyphenated (<=120)",
    "excerpt": "string (20-500)",
    "categorySlug": "ai-technology | software-productivity | entrepreneurship | marketing-ecommerce | future-of-work",
    "contentMarkdown": ">=300 words, no raw HTML",
    "primaryKeyword": "string",
    "secondaryKeywords": ["string"],
    "searchIntent": "string",
    "editorialAngle": "string",
    "topicCluster": "string",
    "metaTitle": "string (5-120)",
    "metaDescription": "string (30-250)",
    "ogTitle": "string",
    "ogDescription": "string",
    "eventDate": "YYYY-MM-DD (event date, not publication date)",
    "byline": "Orindle Editorial Team",
    "schemaType": "Article | BlogPosting | NewsArticle",
    "sources": [{ "title": "", "publisher": "", "url": "https://", "publicationDate": "YYYY-MM-DD", "accessDate": "YYYY-MM-DD", "claimSupported": "" }],
    "media": [{ "type": "image | illustration | video_embed", "assetReference": "", "alt": "", "caption": "", "credit": "", "rightsBasis": "", "sourceUrl": "https://", "aiGenerated": true }],
    "internalLinkSlugs": ["existing-article-slug"]
  } ]
}`;

function section(title: string, lines: string[]): string {
  if (lines.length === 0) {
    return `## ${title}\nNone recorded yet.`;
  }
  return `## ${title}\n${lines.join("\n")}`;
}

function truncationNotice(total: number, shown: number): string {
  return total > shown ? `\n(${total - shown} older entries omitted.)` : "";
}

export const ARCHIVE_CONTEXT_LIMIT = 400;

/**
 * Compose the complete Master Prompt for one execution.
 * Order is stable so the copied text is diff-able between runs.
 */
export function buildMasterPrompt(context: MasterPromptContext): BuiltMasterPrompt {
  const generatedAt = ISO(context.generatedAt);
  const mediaLimit =
    context.maxGeneratedImagesPerSession ?? MAX_GENERATED_IMAGES_PER_SESSION;
  const rules = context.activeVersion?.body?.trim()
    ? context.activeVersion.body.trim()
    : DEFAULT_EDITORIAL_RULES;

  const archiveShown = context.archive.slice(0, ARCHIVE_CONTEXT_LIMIT);
  const archiveLines = archiveShown.map(
    (entry, index) =>
      `${index + 1}. “${entry.title}” — slug: ${entry.slug} · category: ${entry.category} · keyword: ${entry.primaryKeyword} · cluster: ${entry.topicCluster}` +
      (entry.publishedAt ? ` · published: ${entry.publishedAt.slice(0, 10)}` : ""),
  );
  const notice = truncationNotice(context.archive.length, archiveShown.length);
  if (notice) archiveLines.push(notice);

  const batchLines = context.recentBatches.map(
    (batch) =>
      `- ${batch.createdAt.slice(0, 19).replace("T", " ")} UTC · ${batch.articleCount} articles · status: ${batch.status} · batch ${batch.id}`,
  );

  const draftLines = context.draftQueue.map(
    (draft) =>
      `- “${draft.title}” (${draft.slug}) · status: ${draft.status} · updated ${draft.updatedAt.slice(0, 10)}`,
  );

  const memoryLines = context.editorialMemory.map(
    (memory) =>
      `- “${memory.title}” · cluster: ${memory.topicCluster} · keyword: ${memory.primaryKeyword} · added ${memory.createdAt.slice(0, 10)}`,
  );

  const gapLines = context.coverageGaps.map(
    (gap) =>
      `- ${gap.category}: ${gap.published} published, ${gap.drafts} in draft queue (${(gap.share * 100).toFixed(1)}% of the archive)`,
  );

  const prompt = [
    "# ORINDLE NEWS — MASTER PROMPT",
    "",
    `Execution timestamp: ${generatedAt} (UTC). Treat this as the moment of research.`,
    `Active prompt version: ${context.activeVersion ? `v${context.activeVersion.version}` : "default rules (no stored version)"}`,
    context.activeVersion
      ? `Prompt last updated: ${context.activeVersion.updatedAt}`
      : "Prompt last updated: not recorded",
    "",
    "## Editorial rules",
    rules,
    "",
    section(
      `Published archive (${context.archive.length} articles — do not repeat these topics)`,
      archiveLines,
    ),
    "",
    section(
      `Recent import batches (${context.recentBatches.length})`,
      batchLines,
    ),
    "",
    section(`Draft queue (${context.draftQueue.length})`, draftLines),
    "",
    section(
      `Editorial memory (${context.editorialMemory.length} previously covered titles)`,
      memoryLines,
    ),
    "",
    section("Current coverage gaps and category balance", gapLines),
    "",
    "## Duplicate avoidance",
    "- A candidate is a duplicate if its normalised title, primary keyword or topic cluster matches any archive, draft or memory entry above.",
    "- Ten distinct angles per run. No two packages may target the same search intent.",
    "",
    "## Media limit",
    `- Maximum ${mediaLimit} generated images per AI session. Set aiGenerated: true on every generated asset and record its rights basis.`,
    `- Every media item must be editorially necessary; zero images is a valid outcome.`,
    "",
    "## Required output",
    `Return a single JSON object with exactly ${ARTICLES_PER_BATCH} article packages, matching this schema:`,
    IMPORT_SCHEMA_SUMMARY,
  ].join("\n");

  return {
    prompt,
    version: context.activeVersion?.version ?? null,
    updatedAt: context.activeVersion?.updatedAt ?? null,
    generatedAt,
    counts: {
      archive: context.archive.length,
      batches: context.recentBatches.length,
      drafts: context.draftQueue.length,
      memory: context.editorialMemory.length,
      categories: context.coverageGaps.length,
    },
  };
}
