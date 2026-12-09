import { Card, Rules } from "@/components/admin/ui";

export default function AdvertiserAccount({ email }: { email: string | null }) {
  return (
    <>
      <div className="admin-page-head">
        <div>
          <div className="admin-eyebrow">ORINDLE / ADVERTISER</div>
          <h1 className="admin-heading">Account Settings</h1>
          <p className="admin-description">Your sign-in identity and session.</p>
        </div>
      </div>

      <div className="admin-grid">
        <Card title="Sign-in">
          <Rules
            items={[
              ["Email", email ?? "—"],
              ["Provider", "Supabase Auth"],
              ["Session", "HTTP-only cookie, refreshed on each request"],
              ["Access", "Scoped to your own advertiser records"],
            ]}
          />
          <form action="/auth/signout" method="post" className="mt-4">
            <button type="submit" className="admin-button">
              Sign out
            </button>
          </form>
        </Card>

        <Card title="Changing your email or password">
          <p className="advertiser-help">
            Email and password changes are handled by Orindle support while the self-service
            flow is reviewed for security. Write to{" "}
            <a className="text-accent hover:underline" href="mailto:tejassutar.business@gmail.com">
              tejassutar.business@gmail.com
            </a>{" "}
            from your registered address.
          </p>
        </Card>
      </div>
    </>
  );
}
