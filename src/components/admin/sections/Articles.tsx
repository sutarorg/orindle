import Link from "next/link";
import { adminDataConfigured, loadArticles } from "@/lib/admin/data";
import { Card, DataTable, Empty, PageHead } from "../ui";

const STATUSES = [
  { value: "", label: "All" },
  { value: "draft", label: "Draft" },
  { value: "needs_review", label: "Needs review" },
  { value: "approved", label: "Approved" },
  { value: "published", label: "Published" },
  { value: "archived", label: "Archived" },
];

export default async function ArticlesSection({
  searchParams,
}: {
  searchParams: { q?: string; status?: string; page?: string };
}) {
  const configured = adminDataConfigured();
  const page = Math.max(1, Number.parseInt(searchParams.page ?? "1", 10) || 1);
  const result = configured
    ? await loadArticles({ query: searchParams.q, status: searchParams.status, page })
    : null;

  return (
    <>
      <PageHead
        section="articles"
        description="The publication's article library, read from the editorial database."
        status={result ? `${result.data.total} records` : "Setup required"}
      />

      <Card title="Library" subtitle="Search by title or slug; filter by editorial status.">
        <form method="get" className="mt-3 flex flex-wrap items-end gap-2" role="search">
          <div className="admin-field">
            <label htmlFor="article-q">Search</label>
            <input
              id="article-q"
              name="q"
              defaultValue={searchParams.q ?? ""}
              placeholder="Title or slug"
            />
          </div>
          <div className="admin-field">
            <label htmlFor="article-status">Status</label>
            <select id="article-status" name="status" defaultValue={searchParams.status ?? ""}>
              {STATUSES.map((status) => (
                <option key={status.value} value={status.value}>
                  {status.label}
                </option>
              ))}
            </select>
          </div>
          <button type="submit" className="admin-button primary">
            Apply
          </button>
        </form>

        {!configured ? (
          <Empty
            title="Database not configured"
            body="Add the Supabase environment variables and apply the migrations to read the article library."
          />
        ) : result && result.data.rows.length > 0 ? (
          <>
            <DataTable
              caption="Article library"
              columns={["Title", "Category", "Status", "Updated"]}
              rows={result.data.rows.map((row) => [
                <span key="t">
                  {row.title}
                  <span className="block text-[12px] text-ink-muted">/articles/{row.slug}</span>
                </span>,
                row.category,
                row.status.replace("_", " "),
                row.updatedAt.slice(0, 10),
              ])}
            />
            <div className="mt-4 flex items-center justify-between text-sm">
              {page > 1 ? (
                <Link
                  className="admin-button"
                  href={`/admin/articles?${new URLSearchParams({ ...(searchParams.q ? { q: searchParams.q } : {}), ...(searchParams.status ? { status: searchParams.status } : {}), page: String(page - 1) })}`}
                >
                  ← Previous
                </Link>
              ) : (
                <span />
              )}
              <span className="admin-subtitle">
                Page {result.data.page} · {result.data.rows.length} of {result.data.total}
              </span>
              {result.data.hasMore ? (
                <Link
                  className="admin-button"
                  href={`/admin/articles?${new URLSearchParams({ ...(searchParams.q ? { q: searchParams.q } : {}), ...(searchParams.status ? { status: searchParams.status } : {}), page: String(page + 1) })}`}
                >
                  Next →
                </Link>
              ) : (
                <span />
              )}
            </div>
          </>
        ) : (
          <Empty
            title="No articles match this view"
            body="Nothing has been imported or published yet. Use the AI Publishing Studio to import a validated batch, then edit it here."
          />
        )}
      </Card>
    </>
  );
}
