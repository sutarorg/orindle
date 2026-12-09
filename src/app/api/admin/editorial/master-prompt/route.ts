import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { getSessionUser, hasRole } from "@/lib/server/auth";
import {
  EMPTY_CONTEXT,
  loadPromptContext,
  toPromptInput,
  type LoadedContext,
} from "@/lib/editorial/context";
import { buildMasterPrompt } from "@/lib/editorial/master-prompt";
import { rateLimit } from "@/lib/rate-limit";
import { resolveSupabaseConfig } from "@/lib/server/env";
import { createClient } from "@supabase/supabase-js";

/**
 * GET  /api/admin/editorial/master-prompt  → composed prompt + version metadata
 * POST /api/admin/editorial/master-prompt  → save a new active prompt version
 *
 * Admin-only: the verified Supabase user must hold the `admin` role. Private
 * responses are always `no-store`.
 */

const noStore = { "cache-control": "no-store" } as const;

async function admin(request: NextRequest) {
  const user = await getSessionUser();
  if (!user) return { user: null, status: 401 as const };
  if (!(await hasRole(user.id, "admin"))) return { user: null, status: 403 as const };
  const limit = rateLimit(`prompt:${user.id}`, 60, 60_000);
  if (!limit.ok) return { user: null, status: 429 as const };
  void request;
  return { user, status: 200 as const };
}

export async function GET(request: NextRequest) {
  const auth = await admin(request);
  if (!auth.user) {
    return NextResponse.json({ error: "unauthorized" }, { status: auth.status, headers: noStore });
  }

  // The Master Prompt is always served. When the archive cannot be read, the
  // prompt is composed from the bundled editorial rules alone and flagged
  // `degraded`, so the owner still has the live prompt to copy — labelled honestly
  // rather than replaced by an error card.
  const config = resolveSupabaseConfig();
  let loaded: LoadedContext | null = null;
  let degraded: "not_configured" | "context_unavailable" | null = null;

  try {
    loaded = await loadPromptContext();
  } catch {
    degraded = "context_unavailable";
  }

  if (loaded && !loaded.configured) {
    degraded = "not_configured";
    loaded = null;
  }
  loaded ??= EMPTY_CONTEXT;

  try {
    const built = buildMasterPrompt(toPromptInput(loaded));
    return NextResponse.json(
      {
        prompt: built.prompt,
        version: built.version,
        updatedAt: built.updatedAt,
        generatedAt: built.generatedAt,
        counts: built.counts,
        templateBody: loaded.activeVersion?.body ?? null,
        degraded,
        storageReady: config.serverReady,
      },
      { headers: noStore },
    );
  } catch {
    // The builder itself failed (a bug, not a missing database). Say so plainly.
    return NextResponse.json({ error: "compose_failed" }, { status: 500, headers: noStore });
  }
}

const body = z.object({
  body: z.string().trim().min(50).max(40_000),
});

export async function POST(request: NextRequest) {
  const auth = await admin(request);
  if (!auth.user) {
    return NextResponse.json({ error: "unauthorized" }, { status: auth.status, headers: noStore });
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "invalid_request" }, { status: 400, headers: noStore });
  }

  const parsed = body.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "invalid_request", issues: parsed.error.issues.map((i) => i.message) },
      { status: 400, headers: noStore },
    );
  }

  const { url, serviceRoleKey: secret } = resolveSupabaseConfig();
  if (!url || !secret) {
    return NextResponse.json({ error: "not_configured" }, { status: 503, headers: noStore });
  }

  const client = createClient(url, secret, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
  const { data, error } = await client.rpc("save_prompt_version", {
    p_admin: auth.user.id,
    p_body: parsed.data.body,
  });

  if (error) {
    return NextResponse.json({ error: "save_failed" }, { status: 500, headers: noStore });
  }

  const row = Array.isArray(data) ? (data[0] as { version: number; created_at: string }) : null;
  return NextResponse.json(
    { saved: true, version: row?.version ?? null, savedAt: row?.created_at ?? null },
    { headers: noStore },
  );
}
