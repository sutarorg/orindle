import ProfileForm from "../ProfileForm";
import { loadAdvertiserSnapshot } from "@/lib/advertiser/data";
import { Card, Rules } from "@/components/admin/ui";

export default async function AdvertiserProfile({
  userId,
  saved,
}: {
  userId: string;
  saved?: string;
}) {
  const snapshot = await loadAdvertiserSnapshot(userId);
  const profile = snapshot.profile;

  return (
    <>
      <div className="admin-page-head">
        <div>
          <div className="admin-eyebrow">ORINDLE / ADVERTISER</div>
          <h1 className="admin-heading">Business Profile</h1>
          <p className="admin-description">
            Tell us about your business and the person we can contact about your advertisement.
          </p>
        </div>
        <span className="admin-chip">{profile ? profile.status : "Not saved"}</span>
      </div>

      <Card title="Business details" subtitle="Used for moderation review and your public advertiser label.">
        <ProfileForm
          initial={
            profile
              ? {
                  companyName: profile.companyName,
                  websiteUrl: profile.websiteUrl,
                  description: profile.description,
                  industry: profile.industry,
                  contactName: profile.contactName,
                  contactEmail: profile.contactEmail,
                  countryCode: profile.countryCode,
                  publicLabel: profile.publicLabel ?? "",
                }
              : null
          }
          saved={saved}
        />
      </Card>

      <div className="admin-space">
        <Card title="How your profile is used">
          <Rules
            items={[
              ["Moderation", "Reviewers compare your banner and destination with this profile"],
              ["Public label", "Shown with your advertisement when provided"],
              ["Contact details", "Visible to Orindle administrators only"],
            ]}
          />
        </Card>
      </div>
    </>
  );
}
