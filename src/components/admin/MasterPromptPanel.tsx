"use client";

import { useCallback, useEffect, useRef, useState } from "react";

interface PromptPayload {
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
  templateBody: string | null;
  /** Non-null when the prompt is composed from bundled rules only. */
  degraded: "not_configured" | "context_unavailable" | null;
  storageReady: boolean;
}

type Status =
  | { kind: "loading" }
  | { kind: "ready"; payload: PromptPayload }
  | { kind: "error"; message: string };

/**
 * Master Prompt studio: loads the composed prompt (live archive + memory +
 * timestamp), copies it with a real clipboard action, and saves an edited body as
 * a new active version in Supabase (`prompt_templates`).
 *
 * Copy always fetches a fresh composition first, so the timestamp and archive in
 * the copied text are current — a stale copy is not possible.
 */
export default function MasterPromptPanel() {
  const [status, setStatus] = useState<Status>({ kind: "loading" });
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");
  const [notice, setNotice] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [copying, setCopying] = useState(false);
  const textarea = useRef<HTMLTextAreaElement>(null);

  const load = useCallback(async (showLoading = true) => {
    if (showLoading) setStatus({ kind: "loading" });
    try {
      const response = await fetch("/api/admin/editorial/master-prompt", {
        cache: "no-store",
      });
      if (!response.ok) {
        setStatus({
          kind: "error",
          message:
            response.status === 401
              ? "Your session has ended. Sign in again at /admin/login and reload."
              : response.status === 403
                ? "This account does not hold the admin role."
                : response.status === 429
                  ? "Too many requests. Wait a minute, then reload."
                  : "The prompt could not be composed. Reload to retry.",
        });
        return;
      }
      const payload = (await response.json()) as PromptPayload;
      setStatus({ kind: "ready", payload });
      setDraft(payload.templateBody ?? "");
    } catch {
      setStatus({
        kind: "error",
        message:
          "The prompt could not be composed. Check your connection and reload.",
      });
    }
  }, []);

  useEffect(() => {
    // Deferred to a task so the effect never triggers a synchronous state update;
    // the first render is already the loading state.
    const timer = setTimeout(() => void load(false), 0);
    return () => clearTimeout(timer);
  }, [load]);

  async function copy() {
    setCopying(true);
    setNotice(null);
    try {
      const response = await fetch("/api/admin/editorial/master-prompt", {
        cache: "no-store",
      });
      if (!response.ok) {
        setNotice("Copy failed: the prompt could not be composed.");
        return;
      }
      const payload = (await response.json()) as PromptPayload;
      await navigator.clipboard.writeText(payload.prompt);
      setStatus({ kind: "ready", payload });
      setNotice(
        `Copied ${payload.prompt.length.toLocaleString()} characters — timestamp ${payload.generatedAt}.`,
      );
    } catch {
      setNotice(
        "Copy failed. Your browser blocked clipboard access; select the preview text and copy manually.",
      );
    } finally {
      setCopying(false);
    }
  }

  async function save() {
    setSaving(true);
    setNotice(null);
    try {
      const response = await fetch("/api/admin/editorial/master-prompt", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ body: draft }),
      });
      const payload = (await response.json().catch(() => null)) as {
        saved?: boolean;
        version?: number;
      } | null;
      if (!response.ok || !payload?.saved) {
        setNotice(
          response.status === 400
            ? "The prompt needs at least 50 characters."
            : "The new version could not be saved. Nothing was changed.",
        );
        return;
      }
      setNotice(
        `Saved as version ${payload.version}. It is now the active prompt.`,
      );
      setEditing(false);
      await load();
    } catch {
      setNotice("The new version could not be saved. Nothing was changed.");
    } finally {
      setSaving(false);
    }
  }

  if (status.kind === "loading") {
    return (
      <div className="admin-space" aria-busy="true">
        <div className="skeleton h-3 w-40" />
        <div className="skeleton mt-3 h-3 w-full" />
        <div className="skeleton mt-3 h-3 w-4/5" />
      </div>
    );
  }

  if (status.kind === "error") {
    return (
      <div className="admin-space">
        <div className="admin-empty">
          <strong>Master Prompt unavailable</strong>
          <p>{status.message}</p>
        </div>
        <button
          type="button"
          className="admin-button"
          onClick={() => void load()}
        >
          Retry
        </button>
      </div>
    );
  }

  const { payload } = status;
  const degraded =
    payload.degraded === "context_unavailable"
      ? "The editorial database could not be read just now, so the prompt below is the bundled ruleset without the live archive. Copy is safe; saving is disabled until the database answers."
      : payload.degraded === "not_configured"
        ? "This deployment has no Supabase service key, so the prompt below is the bundled ruleset without the live archive. Add SUPABASE_SERVICE_ROLE_KEY (and the project URL) to include published articles, memory and coverage gaps. Saving a new version needs that key too."
        : null;

  return (
    <div className="admin-space">
      {degraded ? (
        <p
          role="status"
          className="admin-notice mb-3 rounded-[5px] border border-[#f0d7a1] text-[12px] leading-relaxed"
        >
          {degraded}
        </p>
      ) : null}

      <div className="flex flex-wrap items-center gap-2">
        <span className="admin-chip">
          {payload.version === null
            ? "Default rules"
            : `Active v${payload.version}`}
        </span>
        <span className="admin-subtitle">
          {payload.updatedAt
            ? `Last updated ${payload.updatedAt.slice(0, 16).replace("T", " ")} UTC`
            : "No stored version yet"}
        </span>
      </div>

      <div className="admin-space grid gap-2 text-sm text-ink-secondary sm:grid-cols-2">
        <span>{payload.counts.archive} published articles in context</span>
        <span>{payload.counts.drafts} drafts in queue</span>
        <span>{payload.counts.memory} editorial-memory entries</span>
        <span>{payload.counts.batches} recent import batches</span>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <button
          type="button"
          className="admin-button primary"
          onClick={() => void copy()}
          disabled={copying}
        >
          {copying ? "Copying…" : "Copy Master Prompt"}
        </button>
        <button
          type="button"
          className="admin-button"
          onClick={() => {
            setEditing((value) => !value);
            setNotice(null);
            requestAnimationFrame(() => textarea.current?.focus());
          }}
        >
          {editing ? "Close editor" : "Edit rules"}
        </button>
        <button
          type="button"
          className="admin-button"
          onClick={() => void load()}
          disabled={copying || saving}
        >
          Refresh context
        </button>
      </div>

      {notice ? (
        <p role="status" className="admin-file-report mt-3">
          {notice}
        </p>
      ) : null}

      {editing ? (
        <div className="admin-form mt-4">
          <label htmlFor="prompt-body" className="admin-subtitle">
            Editorial rules body — saved as a new version
          </label>
          <textarea
            id="prompt-body"
            ref={textarea}
            className="admin-select mt-2 min-h-[320px] w-full font-mono text-[12px] leading-relaxed"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            spellCheck={false}
          />
          <div className="mt-3 flex gap-2">
            <button
              type="button"
              className="admin-button primary"
              onClick={() => void save()}
              disabled={saving || !payload.storageReady}
              title={
                payload.storageReady
                  ? undefined
                  : "Add SUPABASE_SERVICE_ROLE_KEY to save versions"
              }
            >
              {saving ? "Saving…" : "Save as new version"}
            </button>
            <button
              type="button"
              className="admin-button"
              onClick={() => setEditing(false)}
              disabled={saving}
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <details className="admin-space mt-4">
          <summary className="admin-subtitle cursor-pointer">
            Preview the exact prompt that will be copied (
            {payload.prompt.length.toLocaleString()} characters)
          </summary>
          <pre className="mt-3 max-h-[360px] overflow-auto rounded-[6px] border border-line bg-[#FAFAFA] p-3 text-[12px] leading-relaxed whitespace-pre-wrap">
            {payload.prompt}
          </pre>
        </details>
      )}
    </div>
  );
}
