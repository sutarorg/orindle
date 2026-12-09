import CreativeForm from "../CreativeForm";
import { loadAdvertiserSnapshot } from "@/lib/advertiser/data";
import { Card, Empty, Rules } from "@/components/admin/ui";

export default async function AdvertiserCreatives({
  userId,
  saved,
}: {
  userId: string;
  saved?: string;
}) {
  const snapshot = await loadAdvertiserSnapshot(userId);
  const creative = snapshot.creative;
  const approved = creative?.status === "approved";

  return (
    <>
      <div className="admin-page-head">
        <div>
          <div className="admin-eyebrow">ORINDLE / ADVERTISER</div>
          <h1 className="admin-heading">My Advertisement</h1>
          <p className="admin-description">
            Submit a 16:9 banner for moderation. Approved banners join the shared rotation pool.
          </p>
        </div>
        <span className="admin-chip">
          {creative ? creative.status.replace("_", " ") : "Not submitted"}
        </span>
      </div>

      <div className="admin-grid">
        <Card title="Submit a banner" subtitle="Validated on the server from the file bytes, then moderated">
          <CreativeForm />
        </Card>

        <div className="admin-stack">
          <Card title="Current creative">
            {!creative ? (
              <Empty
                title="No banner submitted"
                body="Your first submission creates a moderation record. Nothing is published automatically."
              />
            ) : (
              <Rules
                items={[
                  ["Status", creative.status.replace("_", " ")],
                  ["Version", `v${creative.version}`],
                  ["Destination", creative.destinationUrl ?? "—"],
                  ["Display name", creative.displayName ?? "—"],
                  ["Alt text", creative.altText ?? "—"],
                  ["Approved asset", creative.publicAssetPath ? "Yes" : "Private until approved"],
                  ...(creative.rejectionReason
                    ? ([["Reviewer note", creative.rejectionReason]] as Array<[string, string]>)
                    : []),
                ]}
              />
            )}
          </Card>

          <Card title="How delivery works">
            <p className="advertiser-help">
              {approved
                ? "Your approved banner is eligible for the shared pool. Delivery depends on reader traffic, comfort rules and fair rotation — no position, volume or result is guaranteed."
                : "A banner only becomes eligible when your membership is active and an administrator approves it. You cannot select a fixed position."}
            </p>
          </Card>
        </div>
      </div>

      {saved ? (
        <p role="status" className="admin-callout mt-4">
          {saved}
        </p>
      ) : null}
    </>
  );
}
