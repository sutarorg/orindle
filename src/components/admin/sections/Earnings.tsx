import { adminDataConfigured, loadMemberships, loadOverview } from "@/lib/admin/data";
import { Card, DataTable, Empty, Metrics, PageHead, Rules, dateTime, money } from "../ui";

export default async function EarningsSection() {
  const configured = adminDataConfigured();
  const [overview, memberships] = configured
    ? await Promise.all([loadOverview(), loadMemberships()])
    : [null, null];

  const data = overview?.data ?? null;
  const rows = memberships?.data ?? [];

  return (
    <>
      <PageHead
        section="earnings"
        description="Recurring subscription value and cash movement, kept strictly separate."
        status={configured ? "Live membership data" : "Setup required"}
      />

      <Metrics
        items={[
          {
            label: "Active subscription MRR",
            value: data ? money(Math.round(data.revenue.mrrUsd * 100)) : "—",
            detail: "Recurring value of active memberships",
          },
          {
            label: "Capacity ceiling",
            value: data ? money(Math.round(data.revenue.capacityMrrUsd * 100)) : "—",
            detail: data ? `${data.memberships.capacity} × ${money(data.memberships.priceCents)}` : "—",
          },
          {
            label: "Cash collected",
            value: "Not available",
            detail: "Requires verified Dodo payment records",
            tone: "attention" as const,
          },
          {
            label: "Refunds & disputes",
            value: "Not available",
            detail: "Requires verified Dodo refund events",
            tone: "attention" as const,
          },
        ]}
      />

      <div className="admin-grid admin-space">
        <Card title="Definitions">
          <Rules
            items={[
              ["MRR", "Sum of active membership amounts; excludes past-due and canceled"],
              ["Cash collected", "Confirmed provider payments within the reporting period"],
              ["Profit", "Cash minus refunds, provider fees and operating costs"],
              ["Capacity maths", "20 × $99 = $1,980 maximum gross MRR at launch"],
              ["$50,000 MRR", "Requires at least 506 active $99 memberships"],
            ]}
          />
        </Card>
        <Card title="Provider state" subtitle="Dodo Payments is the only billing provider.">
          <Rules
            items={[
              ["Checkout", "Server-generated hosted checkout"],
              ["Activation", "Only after a verified webhook event"],
              ["Cancel at period end", "Supported per membership"],
              ["Live verification", "Blocked until Dodo credentials are supplied"],
            ]}
          />
        </Card>
      </div>

      <div className="admin-space">
        <Card title="Memberships" subtitle="Every state is the provider-verified value stored locally.">
          {!configured ? (
            <Empty title="Database not configured" body="Membership records appear once Supabase is configured." />
          ) : rows.length === 0 ? (
            <Empty
              title="No memberships yet"
              body="No advertiser has subscribed. The first membership appears here after a verified Dodo webhook."
            />
          ) : (
            <DataTable
              caption="Advertiser memberships"
              columns={["Advertiser", "Status", "Amount", "Renews", "Created"]}
              rows={rows.map((row) => [
                row.advertiser,
                row.status.replace("_", " "),
                `${money(row.amountCents, row.currency)}${row.cancelAtPeriodEnd ? " · cancels at period end" : ""}`,
                row.periodEnd ? row.periodEnd.slice(0, 10) : "—",
                dateTime(row.createdAt),
              ])}
            />
          )}
        </Card>
      </div>
    </>
  );
}
