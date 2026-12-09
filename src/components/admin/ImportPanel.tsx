"use client";

import { useState, type ChangeEvent } from "react";
import { validateEditorialBatch, type BatchReport } from "@/features/editorial/batch-validation";

type Outcome =
  | { kind: "idle" }
  | { kind: "checking" }
  | { kind: "client_invalid"; report: BatchReport }
  | { kind: "submitting" }
  | { kind: "imported"; batchId: string; warnings: string[] }
  | { kind: "server_error"; message: string; report?: BatchReport };

/**
 * Ten-article batch import, wired to POST /api/admin/editorial/import.
 *
 * Two gates: the shared validator runs locally for instant feedback, then the
 * server re-validates the same bundle, checks admin identity, applies archive-wide
 * duplicate detection and inserts atomically. A local pass never claims success.
 */
export default function ImportPanel() {
  const [outcome, setOutcome] = useState<Outcome>({ kind: "idle" });
  const [fileName, setFileName] = useState<string | null>(null);

  async function handle(file: File | undefined) {
    setOutcome({ kind: "idle" });
    setFileName(null);
    if (!file) return;
    if (!file.name.toLowerCase().endsWith(".json") || file.size > 5 * 1024 * 1024) {
      setOutcome({
        kind: "server_error",
        message: "Choose a JSON file no larger than 5 MB. Nothing was uploaded.",
      });
      return;
    }
    setFileName(file.name);

    let parsed: unknown;
    try {
      parsed = JSON.parse(await file.text());
    } catch {
      setOutcome({ kind: "server_error", message: "The file is not valid JSON. Nothing was uploaded." });
      return;
    }

    const report = validateEditorialBatch(parsed);
    if (!report.valid) {
      setOutcome({ kind: "client_invalid", report });
      return;
    }

    setOutcome({ kind: "submitting" });
    try {
      const response = await fetch("/api/admin/editorial/import", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(parsed),
      });
      const payload = (await response.json().catch(() => null)) as
        | { status?: string; batchId?: string; warnings?: string[]; message?: string; report?: BatchReport }
        | null;

      if (response.ok && payload?.status === "imported_as_drafts" && payload.batchId) {
        setOutcome({
          kind: "imported",
          batchId: payload.batchId,
          warnings: payload.warnings ?? report.warnings,
        });
        return;
      }

      setOutcome({
        kind: "server_error",
        message:
          payload?.message ??
          (response.status === 401 || response.status === 403
            ? "Your session is not authorised to import batches. Sign in as an administrator."
            : response.status === 503
              ? "The editorial database is not configured."
              : "The batch was rejected. No drafts were created."),
        report: payload?.report,
      });
    } catch {
      setOutcome({
        kind: "server_error",
        message: "The import request failed before it reached the server. Nothing was created.",
      });
    }
  }

  const report =
    outcome.kind === "client_invalid" || outcome.kind === "server_error"
      ? outcome.report
      : undefined;

  return (
    <div>
      <div
        className="admin-drop"
        onDragOver={(event) => event.preventDefault()}
        onDrop={(event) => {
          event.preventDefault();
          void handle(event.dataTransfer.files[0]);
        }}
      >
        <p className="admin-copy">
          Drop the JSON bundle here, or choose it from your device. Exactly ten complete
          article packages are required.
        </p>
        <label className="admin-button mt-3 inline-flex" htmlFor="batch-file">
          Choose JSON file
        </label>
        <input
          id="batch-file"
          className="sr-only"
          type="file"
          accept=".json,application/json"
          onChange={(event: ChangeEvent<HTMLInputElement>) => void handle(event.target.files?.[0])}
        />
        {fileName ? <p className="admin-subtitle mt-2">Selected: {fileName}</p> : null}
      </div>

      {outcome.kind === "checking" || outcome.kind === "submitting" ? (
        <p role="status" className="admin-file-report mt-3">
          {outcome.kind === "submitting" ? "Validating on the server and writing drafts…" : "Checking…"}
        </p>
      ) : null}

      {outcome.kind === "client_invalid" ? (
        <div role="alert" className="admin-file-report mt-3">
          <strong>{outcome.report.recordCount} records · {outcome.report.issues.length} errors</strong>
          <p>Nothing was uploaded. Correct these issues and choose the file again.</p>
          <ul className="admin-list">
            {outcome.report.issues.slice(0, 20).map((issue, index) => (
              <li key={index}>
                {issue.record ? `Article ${issue.record}` : "Batch"}
                {issue.field ? ` (${issue.field})` : ""}: {issue.message}
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {outcome.kind === "imported" ? (
        <div role="status" className="admin-file-report mt-3">
          <strong>Batch imported as drafts.</strong>
          <p>
            Batch <code>{outcome.batchId}</code> was written atomically. Ten drafts are now in the
            review queue; nothing was published.
          </p>
          {outcome.warnings.length > 0 ? (
            <ul className="admin-list">
              {outcome.warnings.map((warning, index) => (
                <li key={index}>{warning}</li>
              ))}
            </ul>
          ) : null}
        </div>
      ) : null}

      {outcome.kind === "server_error" ? (
        <div role="alert" className="admin-file-report mt-3">
          <strong>Import rejected</strong>
          <p>{outcome.message}</p>
          {report && report.issues.length > 0 ? (
            <ul className="admin-list">
              {report.issues.slice(0, 20).map((issue, index) => (
                <li key={index}>
                  {issue.record ? `Article ${issue.record}` : "Batch"}: {issue.message}
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
