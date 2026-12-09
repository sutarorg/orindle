import "server-only";

import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { CATEGORIES } from "@/lib/content";
import { resolveSupabaseConfig } from "@/lib/server/env";
import type {
  ArchiveEntry,
  BatchEntry,
  CoverageGap,
  DraftEntry,
  MasterPromptContext,
  MemoryEntry,
  PromptVersion,
} from "./master-prompt";

/**
 * Loads the live Master Prompt context from Supabase.
 *
 * Every list is a real query — there is no sample data anywhere in this path.
 * When Supabase is not configured the loader reports `configured: false` and the
 * caller must refuse to generate a prompt (an "archive-aware" prompt built from
 * invented context would be worse than no prompt at all).
 */

export interface LoadedContext {
  configured: boolean;
  activeVersion: PromptVersion | null;
  archive: ArchiveEntry[];
  recentBatches: BatchEntry[];
  draftQueue: DraftEntry[];
  editorialMemory: MemoryEntry[];
  coverageGaps: CoverageGap[];
}

function privileged(): SupabaseClient | null {
  const { url, serviceRoleKey: secret } = resolveSupabaseConfig();
  if (!url || !secret) return null;
  return createClient(url, secret, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}

export const EMPTY_CONTEXT: LoadedContext = {
  configured: false,
  activeVersion: null,
  archive: [],
  recentBatches: [],
  draftQueue: [],
  editorialMemory: [],
  coverageGaps: [],
};

export async function loadPromptContext(): Promise<LoadedContext> {
  const client = privileged();
  if (!client) return EMPTY_CONTEXT;

  const [versionResult, archiveResult, batchResult, draftResult, memoryResult] =
    await Promise.all([
      client
        .from("prompt_templates")
        .select("version, body, created_at")
        .eq("prompt_key", "master")
        .eq("is_active", true)
        .maybeSingle(),
      client
        .from("articles")
        .select("title, slug, primary_keyword, editorial_angle, published_at, categories(name)")
        .eq("status", "published")
        .order("published_at", { ascending: false })
        .limit(500),
      client
        .from("editorial_batches")
        .select("id, created_at, article_count")
        .order("created_at", { ascending: false })
        .limit(10),
      client
        .from("articles")
        .select("title, slug, status, updated_at")
        .in("status", ["draft", "needs_review", "approved"])
        .order("updated_at", { ascending: false })
        .limit(60),
      client
        .from("editorial_memory")
        .select("normalized_title, topic_cluster, primary_keyword, created_at")
        .order("created_at", { ascending: false })
        .limit(300),
    ]);

  const failures = [
    versionResult.error,
    archiveResult.error,
    batchResult.error,
    draftResult.error,
    memoryResult.error,
  ].filter(Boolean);
  if (failures.length > 0) {
    // A partial context could let the agent duplicate an article. Fail closed.
    throw new Error("editorial context unavailable");
  }

  const archive: ArchiveEntry[] = (archiveResult.data ?? []).map((row) => {
    const category = row.categories as { name?: string } | { name?: string }[] | null;
    const name = Array.isArray(category) ? category[0]?.name : category?.name;
    return {
      title: row.title as string,
      slug: row.slug as string,
      category: name ?? "Uncategorised",
      primaryKeyword: (row.primary_keyword as string | null) ?? "—",
      topicCluster: (row.editorial_angle as string | null) ?? "—",
      publishedAt: (row.published_at as string | null) ?? null,
    };
  });

  const draftQueue: DraftEntry[] = (draftResult.data ?? []).map((row) => ({
    title: row.title as string,
    slug: row.slug as string,
    status: row.status as string,
    updatedAt: row.updated_at as string,
  }));

  const recentBatches: BatchEntry[] = (batchResult.data ?? []).map((row) => ({
    id: row.id as string,
    createdAt: row.created_at as string,
    articleCount: Number(row.article_count) || 0,
    status: "imported",
  }));

  const editorialMemory: MemoryEntry[] = (memoryResult.data ?? []).map((row) => ({
    title: row.normalized_title as string,
    topicCluster: (row.topic_cluster as string | null) ?? "—",
    primaryKeyword: (row.primary_keyword as string | null) ?? "—",
    createdAt: row.created_at as string,
  }));

  const totalPublished = archive.length;
  const coverageGaps: CoverageGap[] = CATEGORIES.map((category) => {
    const published = archive.filter((entry) => entry.category === category.name).length;
    const drafts = draftQueue.filter((draft) =>
      draft.slug.startsWith(category.slug),
    ).length;
    return {
      category: category.name,
      published,
      drafts,
      share: totalPublished === 0 ? 0 : published / totalPublished,
    };
  });

  return {
    configured: true,
    activeVersion: versionResult.data
      ? {
          version: Number(versionResult.data.version),
          body: versionResult.data.body as string,
          updatedAt: versionResult.data.created_at as string,
        }
      : null,
    archive,
    recentBatches,
    draftQueue,
    editorialMemory,
    coverageGaps,
  };
}

/** Convert a loaded context into the pure builder input, stamping `now`. */
export function toPromptInput(
  loaded: LoadedContext,
  now: Date = new Date(),
): MasterPromptContext {
  return {
    generatedAt: now,
    activeVersion: loaded.activeVersion,
    archive: loaded.archive,
    recentBatches: loaded.recentBatches,
    draftQueue: loaded.draftQueue,
    editorialMemory: loaded.editorialMemory,
    coverageGaps: loaded.coverageGaps,
  };
}
