import type { Metadata } from "next";
import { connection } from "next/server";
import Link from "next/link";
import AdminShell from "@/components/admin/AdminShell";
import { isAuthConfigured, requireAdmin } from "@/lib/server/auth";
import EnvStatus from "@/components/admin/EnvStatus";
import { missingEnvFor } from "@/lib/server/env";

// Session-dependent route: opt out of instant-navigation validation and render
// on the server for the signed-in user (Next.js 16 Cache Components).
export const instant = false;

export const metadata: Metadata = {
  title: "Admin | Orindle",
  robots: { index: false, follow: false },
};

/**
 * Admin workspace guard.
 *
 * - No configured auth → a setup screen with no data and no controls.
 * - Signed out → redirect to /admin/login?next=… (served outside this route group).
 * - Signed in without the admin role → a truthful 403, never any data.
 */
export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Render on every request. Without this the layout is prerendered at build time,
  // which bakes the "not configured" screen (and empty section shells) into the
  // static HTML — a deployment whose variables were added after the build would
  // keep serving that screen forever. `connection()` is the Cache Components way to
  // opt out; `export const dynamic` is a hard error here.
  await connection();

  if (!isAuthConfigured()) {
    return (
      <main className="mx-auto flex min-h-screen max-w-[720px] flex-col justify-center px-6 py-16">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-muted">
          Orindle
        </p>
        <h1 className="mt-3 text-[28px] font-bold leading-tight tracking-tight text-ink">
          Admin workspace is not configured
        </h1>
        <p className="mt-3 text-[15px] leading-relaxed text-ink-secondary">
          This workspace requires Supabase Auth, and this deployment is missing{" "}
          <strong>{missingEnvFor("auth").join(" and ")}</strong>. Add the
          variable in your hosting dashboard and redeploy — the panel below
          shows which names the running build actually resolved.
        </p>
        <div className="mt-6 rounded-card border border-line bg-surface p-5">
          <EnvStatus />
        </div>
        <Link href="/" className="admin-button mt-6 inline-flex w-fit">
          ← Back to Orindle News
        </Link>
      </main>
    );
  }

  const admin = await requireAdmin("/admin");
  if (!admin) {
    return (
      <main className="mx-auto flex min-h-screen max-w-[640px] flex-col justify-center px-6 py-16">
        <h1 className="text-[28px] font-bold leading-tight tracking-tight text-ink">
          Administrator access required
        </h1>
        <p className="mt-3 text-[15px] leading-relaxed text-ink-secondary">
          You are signed in, but this account does not hold the administrator
          role. Advertiser accounts can use the advertising dashboard;
          administrator access is granted only by the site owner.
        </p>
        <Link
          href="/advertiser"
          className="admin-button mt-6 inline-flex w-fit"
        >
          Go to the advertiser dashboard
        </Link>
      </main>
    );
  }

  return <AdminShell adminEmail={admin.email}>{children}</AdminShell>;
}
