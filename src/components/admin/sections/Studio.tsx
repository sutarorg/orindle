import MasterPromptPanel from "../MasterPromptPanel";
import ImportPanel from "../ImportPanel";
import { Card, Empty, PageHead } from "../ui";
import { adminDataConfigured, loadArticles } from "@/lib/admin/data";

/** AI Publishing Studio — Master Prompt, ten-article import, queues. */
export default async function StudioSection() {
  const configured = adminDataConfigured();
  const drafts = configured ? await loadArticles({ status: "draft", pageSize: 10 }) : null;

  return (
    <>
      <PageHead
        section="ai-studio"
        description="Prepare the next ten thoroughly researched Orindle article drafts."
      />

      <Card
        title="Master Prompt"
        subtitle="Versioned in Supabase · current date, archive, memory and coverage gaps appended at copy time"
      >
        <MasterPromptPanel />
      </Card>

      <div className="admin-grid admin-space">
        <Card title="Workflow" subtitle="External research agent, human editorial review.">
          <div className="admin-workflow">
            {[
              ["01", "Copy", "Copy the Master Prompt — it carries the live archive and timestamp."],
              ["02", "Research", "Run ten distinct, source-backed packages in the external agent."],
              ["03", "Import", "Paste the bundle here; the server validates and writes drafts atomically."],
              ["04", "Review", "A human edits and publishes. Imports never publish automatically."],
            ].map(([step, title, body]) => (
              <div className="admin-step" key={step}>
                <b>{step}</b>
                <div>
                  <strong>{title}</strong>
                  <p>{body}</p>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card title="Current draft queue" subtitle="Imported drafts awaiting editorial review.">
          {!configured ? (
            <Empty title="Database not configured" body="Drafts appear here once Supabase is configured." />
          ) : drafts && drafts.data.rows.length > 0 ? (
            <ul className="admin-list">
              {drafts.data.rows.map((row) => (
                <li key={row.id}>
                  {row.title} · {row.status} · updated {row.updatedAt.slice(0, 10)}
                </li>
              ))}
            </ul>
          ) : (
            <Empty
              title="No drafts yet"
              body="Import a validated batch to create the first ten drafts. Nothing is pre-filled."
            />
          )}
        </Card>
      </div>

      <div className="admin-space">
        <Card
          title="Import a batch"
          subtitle="JSON bundle · exactly 10 complete articles · maximum 5 MB"
        >
          <ImportPanel />
        </Card>
      </div>

      <div className="admin-space admin-callout">
        Media limit: at most ten generated images per AI session. Images are optional and must be
        editorially necessary — never a quota to fill.
      </div>
    </>
  );
}
