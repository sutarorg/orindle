import { adminDataConfigured, loadDelivery } from "@/lib/admin/data";
import { Card, DataTable, Empty, PageHead, Rules } from "../ui";

export default async function AnalyticsSection() {
  const configured = adminDataConfigured();
  const delivery = configured ? await loadDelivery() : null;
  const data = delivery?.data;

  const ctr =
    data && data.served > 0 ? `${((data.clicked / data.served) * 100).toFixed(2)}%` : "—";
  const viewability =
    data && data.served > 0 ? `${((data.viewable / data.served) * 100).toFixed(1)}%` : "—";

  return (
    <>
      <PageHead
        section="analytics"
        description="Orindle first-party measurement only. No third-party analytics product is installed."
        status={configured ? "First-party ledger" : "Setup required"}
      />

      <div className="admin-grid">
        <Card title="Advertising delivery" subtitle="Definitions used by advertiser reports.">
          <Rules
            items={[
              ["Served", "A creative was returned and rendered into a slot"],
              ["Viewable", "At least 50% visible for one continuous second"],
              ["Clicks", "A reader followed the served creative's stored destination"],
              ["CTR denominator", "Served impressions (never zero-divided)"],
              ["Skipped", "A transition creative was dismissed"],
            ]}
          />
        </Card>
        <Card title="Totals">
          {!configured || !data ? (
            <Empty title="Database not configured" body="Delivery totals appear once the first-party ledger is readable." />
          ) : data.served === 0 ? (
            <Empty
              title="No delivery recorded yet"
              body="No ad has been served. Empty is the honest state until an approved campaign exists."
            />
          ) : (
            <Rules
              items={[
                ["Served", String(data.served)],
                ["Viewable", `${data.viewable} (${viewability})`],
                ["Clicks", `${data.clicked} (${ctr})`],
                ["Skipped", String(data.skipped)],
              ]}
            />
          )}
        </Card>
      </div>

      <div className="admin-space">
        <Card title="By placement">
          {!data || data.byPlacement.length === 0 ? (
            <Empty title="No placement data" body="Placement-level delivery appears after the first served impression." />
          ) : (
            <DataTable
              caption="Delivery by placement"
              columns={["Placement", "Served", "Viewable", "Clicks"]}
              rows={data.byPlacement.map((row) => [
                row.placement,
                String(row.served),
                String(row.viewable),
                String(row.clicked),
              ])}
            />
          )}
        </Card>
      </div>
    </>
  );
}
