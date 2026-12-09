import Link from "next/link";
import { loadAdvertiserSnapshot } from "@/lib/advertiser/data";
import { Card, Empty, Rules, money } from "@/components/admin/ui";

/** Overview — the advertiser's own membership, creative and delivery state. */
export default async function AdvertiserOverview({ userId }: { userId: string }) {
  const snapshot = await loadAdvertiserSnapshot(userId);
  const { profile, membership, creative, capacity, report } = snapshot;

  return (
    <>
      <div className="admin-page-head">
        <div>
          <div className="admin-eyebrow">ORINDLE / ADVERTISER</div>
          <h1 className="admin-heading">Overview</h1>
          <p className="admin-description">
            Your membership, creative and delivery — from Orindle&apos;s own records.
          </p>
        </div>
        <span className="admin-chip">
          {membership?.status === "active" ? "Membership active" : "No active membership"}
        </span>
      </div>

      <Card title="Orindle Advertising Membership" subtitle="$99 USD per month · shared rotation pool">
        <Rules
          items={[
            [
              "Membership",
              membership
                ? `${membership.status} · ${money(membership.amountCents, membership.currency)} per month`
                : "Not subscribed yet",
            ],
            [
              "Paid through",
              membership?.periodEnd ? membership.periodEnd.slice(0, 10) : "—",
            ],
            [
              "Capacity",
              `${capacity.active} of ${capacity.capacity} paid memberships in use`,
            ],
            ["Position choice", "Not offered — your creative joins one shared pool"],
          ]}
        />
        <Link href="/advertiser/billing" className="admin-button mt-4 inline-flex">
          Subscription & billing
        </Link>
      </Card>

      <div className="admin-grid admin-space">
        <Card title="Business profile">
          {profile ? (
            <Rules
              items={[
                ["Business", profile.companyName],
                ["Website", profile.websiteUrl],
                ["Moderation status", profile.status],
              ]}
            />
          ) : (
            <Empty
              title="No profile saved"
              body="Add your business details so a creative can be reviewed against them."
            />
          )}
        </Card>

        <Card title="Creative">
          {creative ? (
            <Rules
              items={[
                ["Status", creative.status.replace("_", " ")],
                ["Version", `v${creative.version}`],
                ["Destination", creative.destinationUrl ?? "—"],
                ["Submitted", creative.createdAt.slice(0, 10)],
              ]}
            />
          ) : (
            <Empty
              title="No banner submitted"
              body="A 16:9 banner is required before your membership can deliver."
            />
          )}
        </Card>
      </div>

      <div className="admin-grid admin-space">
        <Card title="Delivery" subtitle="First-party ledger, your records only">
          {report.served === 0 ? (
            <Empty
              title="No delivery recorded yet"
              body="Nothing has been served. This is not the same as zero impressions across an active campaign — it means no serve event exists."
            />
          ) : (
            <Rules
              items={[
                ["Served", String(report.served)],
                ["Viewable", String(report.viewable)],
                ["Clicks", String(report.clicked)],
                [
                  "CTR (served)",
                  `${((report.clicked / report.served) * 100).toFixed(2)}%`,
                ],
              ]}
            />
          )}
        </Card>

        <Card title="Next step">
          <div className="admin-callout">
            {!profile
              ? "Complete your business profile."
              : !membership
                ? "Start your membership from Subscription & Billing."
                : !creative
                  ? "Submit a 16:9 banner for moderation."
                  : creative.status === "approved"
                    ? "You are eligible to rotate. Delivery is not guaranteed."
                    : "Your banner is with the moderation team."}
          </div>
        </Card>
      </div>
    </>
  );
}
