import { loadAdvertiserSnapshot } from "@/lib/advertiser/data";
import { Card, DataTable, Empty, Rules } from "@/components/admin/ui";

export default async function AdvertiserPerformance({ userId }: { userId: string }) {
  const snapshot = await loadAdvertiserSnapshot(userId);
  const report = snapshot.report;
  const servedCtr = report.served > 0 ? ((report.clicked / report.served) * 100).toFixed(2) : null;
  const viewableCtr =
    report.viewable > 0 ? ((report.clicked / report.viewable) * 100).toFixed(2) : null;

  return (
    <>
      <div className="admin-page-head">
        <div>
          <div className="admin-eyebrow">ORINDLE / ADVERTISER</div>
          <h1 className="admin-heading">Performance</h1>
          <p className="admin-description">
            Delivery from Orindle&apos;s first-party ledger. Only your own records are shown.
          </p>
        </div>
        <span className="admin-chip">{report.served > 0 ? "Recorded delivery" : "No delivery yet"}</span>
      </div>

      <div className="admin-grid">
        <Card title="Totals (last 60 days)">
          {report.served === 0 ? (
            <Empty
              title="No delivery recorded"
              body="No serve event exists for your creative. This is different from a filled campaign reporting zero — there is nothing to report yet."
            />
          ) : (
            <Rules
              items={[
                ["Served", String(report.served)],
                ["Viewable", String(report.viewable)],
                ["Clicks", String(report.clicked)],
                ["Skipped transitions", String(report.skipped)],
                ["Served CTR", servedCtr ? `${servedCtr}%` : "—"],
                ["Viewable CTR", viewableCtr ? `${viewableCtr}%` : "—"],
              ]}
            />
          )}
        </Card>

        <Card title="Definitions">
          <Rules
            items={[
              ["Served", "Your banner was returned and rendered in a slot"],
              ["Viewable", "At least 50% visible for one continuous second"],
              ["Click", "A reader followed the stored destination"],
              ["CTR", "Clicks ÷ the stated denominator; undefined when the denominator is zero"],
              ["Fairness", "Impressions are balanced across active members; volume is not guaranteed"],
            ]}
          />
        </Card>
      </div>

      <div className="admin-space">
        <Card title="Daily delivery">
          {report.days.length === 0 ? (
            <Empty title="No daily records" body="Daily rows appear after the first served impression." />
          ) : (
            <DataTable
              caption="Daily delivery"
              columns={["Day", "Served", "Viewable", "Clicks"]}
              rows={report.days.map((day) => [
                day.day,
                String(day.served),
                String(day.viewable),
                String(day.clicked),
              ])}
            />
          )}
        </Card>
      </div>
    </>
  );
}
