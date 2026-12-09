import Link from "next/link";
import { adminDataConfigured, loadOverview } from "@/lib/admin/data";
import MasterPromptPanel from "../MasterPromptPanel";
import { Card, Empty, Metrics, PageHead, money } from "../ui";

/** The Master Prompt card is the same panel as AI Studio, always available. */
function MasterPromptCard() {
  return (
    <Card
      title="Master Prompt"
      subtitle="Current date, archive, editorial memory and coverage gaps are appended at copy time"
    >
      <MasterPromptPanel />
      <Link href="/admin/ai-studio" className="admin-button mt-4 inline-flex">
        Open AI Publishing Studio
      </Link>
    </Card>
  );
}

/** Overview — every figure is a live query, separated by source of truth. */
export default async function OverviewSection() {
  if (!adminDataConfigured()) {
    return (
      <>
        <PageHead
          section="overview"
          description="A live view of the publication, advertising and business health."
          status="Setup required"
        />
        <Card title="Database not configured">
          <Empty
            title="No data source is configured"
            body="Add NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY to this deployment, apply the migrations in supabase/migrations, then reload. No figures are displayed until real records exist."
          />
          <Link
            href="/admin/settings"
            className="admin-button mt-4 inline-flex"
          >
            View settings
          </Link>
        </Card>
        <div className="admin-space">
          <MasterPromptCard />
        </div>
      </>
    );
  }

  const overview = await loadOverview();
  const data = overview.data;

  if (!data) {
    return (
      <>
        <PageHead
          section="overview"
          description="A live view of the publication, advertising and business health."
        />
        <Card title="Overview unavailable">
          <Empty
            title="The reporting query failed"
            body="Reload to retry. No figures are shown rather than an incorrect zero."
          />
        </Card>
      </>
    );
  }

  const ctr =
    data.delivery.served > 0
      ? `${((data.delivery.clicked / data.delivery.served) * 100).toFixed(2)}% of served`
      : "No served impressions yet";

  return (
    <>
      <PageHead
        section="overview"
        description="A live view of the publication, advertising and business health."
        status={
          data.memberships.active === 0 ? "No active memberships" : "Live data"
        }
      />

      <Metrics
        items={[
          {
            label: "Active memberships / capacity",
            value: `${data.memberships.active} / ${data.memberships.capacity}`,
            detail: `${data.memberships.pastDue} past due · ${data.memberships.canceled} canceled`,
          },
          {
            label: "Subscription MRR",
            value: money(Math.round(data.revenue.mrrUsd * 100)),
            detail: `Recurring value of active memberships · not cash received`,
          },
          {
            label: "Capacity ceiling",
            value: money(Math.round(data.revenue.capacityMrrUsd * 100)),
            detail: `${data.memberships.capacity} × ${money(data.memberships.priceCents, data.memberships.currency)}`,
          },
          {
            label: "Cash collected",
            value: "Not yet available",
            detail: "Requires verified Dodo payment records (see Earnings)",
          },
          {
            label: "Published articles",
            value: String(data.articles.published),
            detail: `${data.articles.drafts} drafts · ${data.articles.needsReview} awaiting review`,
          },
          {
            label: "Creatives pending review",
            value: String(data.advertising.creativesPending),
            detail: `${data.advertising.creativesApproved} approved`,
          },
          {
            label: "Ad delivery",
            value: `${data.delivery.served} served`,
            detail: `${data.delivery.viewable} viewable · ${data.delivery.clicked} clicks (${ctr})`,
          },
          {
            label: "Contact submissions",
            value: String(data.contact.newSubmissions),
            detail: "Unread messages stored in Supabase",
          },
        ]}
      />

      <div className="admin-grid admin-space">
        <Card
          title="Revenue definitions"
          subtitle="Recurring value is never presented as cash or profit."
        >
          <div className="admin-space">
            <div className="admin-rule">
              <strong>MRR</strong>
              <span>
                Sum of active membership amounts. Past-due and canceled
                memberships are excluded.
              </span>
            </div>
            <div className="admin-rule">
              <strong>Cash received</strong>
              <span>
                Confirmed Dodo payments only. Not connected until verified
                webhook records exist.
              </span>
            </div>
            <div className="admin-rule">
              <strong>Profit</strong>
              <span>
                Cash received minus refunds, provider fees and operating costs.
                Not derivable yet.
              </span>
            </div>
          </div>
        </Card>

        <Card
          title="Measurement source"
          subtitle="Orindle first-party analytics only."
        >
          <div className="admin-space">
            <div className="admin-rule">
              <strong>Advertising delivery</strong>
              <span>
                First-party ad ledger written when a creative is served, viewed,
                clicked or skipped.
              </span>
            </div>
            <div className="admin-rule">
              <strong>Reader analytics</strong>
              <span>
                No third-party analytics product is installed on Orindle.
              </span>
            </div>
          </div>
        </Card>
      </div>

      <div className="admin-space">
        <MasterPromptCard />
      </div>
    </>
  );
}
