import { adminDataConfigured, loadContactSubmissions, loadSettings } from "@/lib/admin/data";
import { SITE } from "@/lib/content";
import EnvStatus from "../EnvStatus";
import { Card, DataTable, Empty, PageHead, Rules, dateTime, money } from "../ui";

export default async function SettingsSection() {
  const configured = adminDataConfigured();
  const [settings, contact] = configured
    ? await Promise.all([loadSettings(), loadContactSubmissions()])
    : [null, null];
  const data = settings?.data ?? null;
  const messages = contact?.data ?? [];

  return (
    <>
      <PageHead
        section="settings"
        description="Publication identity, launch rules and operational state."
        status={configured ? "Read-only view" : "Setup required"}
      />

      <Card
        title="Deployment environment"
        subtitle="What this running build actually resolved. Names only — values are never displayed."
      >
        <EnvStatus />
      </Card>

      <div className="admin-grid admin-space">
        <Card title="Publication">
          <Rules
            items={[
              ["Site", SITE.siteName],
              ["Domain", SITE.domain],
              ["Byline", SITE.byline],
              ["Public contact", SITE.contactEmailPublic],
            ]}
          />
        </Card>
        <Card title="Advertising settings" subtitle="Stored in advertising_settings; changed with an audited operation.">
          {!configured ? (
            <Empty title="Database not configured" body="Capacity and pricing display once Supabase is configured." />
          ) : !data ? (
            <Empty title="Settings row missing" body="Apply the migrations to create the default advertising settings row." />
          ) : (
            <Rules
              items={[
                ["Monthly price", money(data.monthlyPriceCents, data.currency)],
                ["Active capacity", `${data.capacity} paid memberships`],
                ["Currency", data.currency],
                ["Last updated", dateTime(data.updatedAt)],
              ]}
            />
          )}
        </Card>
      </div>

      <div className="admin-grid admin-space">
        <Card title="Services in use" subtitle="Orindle's own infrastructure only.">
          <Rules
            items={[
              ["Authentication", configured ? "Supabase Auth (configured)" : "Not configured"],
              ["Database & storage", configured ? "Supabase Postgres (configured)" : "Not configured"],
              ["Payments", "Dodo Payments (credentials required)"],
              ["Email", "None — contact messages are stored in Supabase"],
              ["Analytics", "Orindle first-party only"],
            ]}
          />
        </Card>
        <Card title="Security">
          <Rules
            items={[
              ["Admin access", "Verified Supabase session + admin role, server-side"],
              ["Advertiser access", "Own records only, enforced by RLS"],
              ["Private responses", "no-store, never shared between accounts"],
              ["Secrets", "Server-only environment variables, never bundled"],
            ]}
          />
        </Card>
      </div>

      <div className="admin-space">
        <Card
          title="Contact inbox"
          subtitle="Messages submitted through /contact, stored in Supabase and visible to administrators only."
        >
          {!configured ? (
            <Empty title="Database not configured" body="Submissions appear here once Supabase is configured." />
          ) : messages.length === 0 ? (
            <Empty
              title="No messages yet"
              body="Nothing has been submitted. The public contact page also offers a direct email link."
            />
          ) : (
            <DataTable
              caption="Contact submissions"
              columns={["Received", "From", "Subject", "Message"]}
              rows={messages.map((row) => [
                dateTime(row.createdAt),
                <span key="f">
                  {row.name}
                  <span className="block text-[12px] text-ink-muted">{row.email}</span>
                </span>,
                row.subject,
                <span key="m" className="block max-w-[420px]">
                  {row.message}
                </span>,
              ])}
            />
          )}
        </Card>
      </div>
    </>
  );
}
