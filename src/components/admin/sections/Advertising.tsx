import { adminDataConfigured, loadCreatives, loadOverview } from "@/lib/admin/data";
import { Card, DataTable, Empty, PageHead, Rules, dateTime } from "../ui";

export default async function AdvertisingSection() {
  const configured = adminDataConfigured();
  const [creatives, overview] = configured
    ? await Promise.all([loadCreatives(), loadOverview()])
    : [null, null];

  const pending = creatives?.data.filter((row) => row.status === "pending_review") ?? [];

  return (
    <>
      <PageHead
        section="advertising"
        description="Advertisers, moderation and shared-pool delivery."
        status={configured ? `${pending.length} awaiting review` : "Setup required"}
      />

      <div className="admin-grid">
        <Card title="Pool configuration">
          <Rules
            items={[
              ["Launch price", "$99 USD / month"],
              ["Capacity", overview?.data ? `${overview.data.memberships.active} of ${overview.data.memberships.capacity} active` : "Not available"],
              ["Position selection", "Not offered — one shared rotation pool"],
              ["Rotation", "Impression-deficit fairness with randomised tie-break"],
            ]}
          />
        </Card>
        <Card title="Delivery, last 7 days">
          <Rules
            items={[
              ["Served impressions", overview?.data ? String(overview.data.delivery.served) : "Not available"],
              ["Viewable (50% for 1s)", overview?.data ? String(overview.data.delivery.viewable) : "Not available"],
              ["Clicks", overview?.data ? String(overview.data.delivery.clicked) : "Not available"],
              ["House creative", "Never counted as paid delivery"],
            ]}
          />
        </Card>
      </div>

      <div className="admin-space">
        <Card title="Creative moderation" subtitle="Only approved creatives from active paid memberships can serve.">
          {!configured ? (
            <Empty title="Database not configured" body="Creative records appear here once Supabase is configured." />
          ) : creatives && creatives.data.length > 0 ? (
            <DataTable
              caption="Advertiser creatives awaiting moderation"
              columns={["Advertiser", "Status", "Version", "Submitted", "Public asset"]}
              rows={creatives.data.map((row) => [
                row.advertiser,
                row.status.replace("_", " "),
                `v${row.version}`,
                dateTime(row.createdAt),
                row.assetPath ? "Published to the approved bucket" : "Private — not deliverable",
              ])}
            />
          ) : (
            <Empty
              title="No creatives submitted"
              body="Advertisers submit a 16:9 banner from their own dashboard. Nothing is fabricated here."
            />
          )}
        </Card>
      </div>

      <div className="admin-space admin-callout">
        Moderation decisions are recorded with the reviewer, timestamp and reason. Until a decision is
        recorded, the creative stays private and can never serve.
      </div>
    </>
  );
}
