import { adminDataConfigured, loadSeoAudit } from "@/lib/admin/data";
import { Card, DataTable, Empty, PageHead, Rules } from "../ui";

/** Internal SEO management: deterministic checks over our own records. */
export default async function SeoSection() {
  const configured = adminDataConfigured();
  const audit = configured ? await loadSeoAudit() : null;
  const data = audit?.data;

  return (
    <>
      <PageHead
        section="seo"
        description="Internal technical and editorial SEO checks for Orindle's own pages."
        status={configured ? `${data?.withIssues ?? 0} pages need attention` : "Setup required"}
      />

      <div className="admin-grid">
        <Card title="What this checks" subtitle="Run against the published archive — no external service involved.">
          <Rules
            items={[
              ["Title length", "65 characters or fewer"],
              ["Meta title", "15–60 characters"],
              ["Meta description", "70–160 characters, required"],
              ["Primary keyword", "Required on every published article"],
              ["Body length", "At least 300 words"],
              ["Featured image", "Required, with alt text"],
              ["Internal links", "At least one internal link in the body"],
            ]}
          />
        </Card>
        <Card title="Coverage">
          {!configured || !data ? (
            <Empty title="Database not configured" body="The audit reads the published archive once Supabase is configured." />
          ) : data.scanned === 0 ? (
            <Empty title="Nothing published yet" body="The audit begins as soon as the first article is published." />
          ) : (
            <Rules
              items={[
                ["Published pages scanned", String(data.scanned)],
                ["Pages with issues", String(data.withIssues)],
                ["Sitemap entries", String(data.sitemapArticles)],
              ]}
            />
          )}
        </Card>
      </div>

      <div className="admin-space">
        <Card title="Findings" subtitle="Fix in the article editor; re-run after each change.">
          {!data || data.rows.length === 0 ? (
            <Empty title="No issues found in the published archive" body="Every published page passed the checks above. Re-run after publishing." />
          ) : (
            <DataTable
              caption="SEO findings"
              columns={["Article", "Issues"]}
              rows={data.rows.map((row) => [
                <span key="s">
                  {row.title}
                  <span className="block text-[12px] text-ink-muted">/articles/{row.slug}</span>
                </span>,
                <ul key="i" className="list-disc pl-4">
                  {row.issues.map((issue) => (
                    <li key={issue}>{issue}</li>
                  ))}
                </ul>,
              ])}
            />
          )}
        </Card>
      </div>
    </>
  );
}
