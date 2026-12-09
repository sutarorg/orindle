import type { Metadata } from "next";
import Link from "next/link";
import AdminShell from "@/components/admin/AdminShell";
import { isAuthConfigured, requireAdmin } from "@/lib/server/auth";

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
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  if (!isAuthConfigured()) {
    return (
      <main className="mx-auto flex min-h-screen max-w-[640px] flex-col justify-center px-6 py-16">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-muted">
          Orindle
        </p>
        <h1 className="mt-3 text-[28px] font-bold leading-tight tracking-tight text-ink">
          Admin workspace is not configured
        </h1>
        <p className="mt-3 text-[15px] leading-relaxed text-ink-secondary">
          This workspace requires Supabase Auth. Set
          <code className="mx-1 rounded bg-page px-1.5 py-0.5 text-[13px]">NEXT_PUBLIC_SUPABASE_URL</code>
          and
          <code className="mx-1 rounded bg-page px-1.5 py-0.5 text-[13px]">NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY</code>
          in the deployment environment, apply the migrations in
          <code className="mx-1 rounded bg-page px-1.5 py-0.5 text-[13px]">supabase/migrations</code>
          and promote the first administrator as described in DEPLOYMENT.md. Until then this route
          exposes no data and no controls.
        </p>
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
          You are signed in, but this account does not hold the administrator role. Advertiser
          accounts can use the advertising dashboard; administrator access is granted only by the
          site owner.
        </p>
        <Link href="/advertiser" className="admin-button mt-6 inline-flex w-fit">
          Go to the advertiser dashboard
        </Link>
      </main>
    );
  }

  return <AdminShell adminEmail={admin.email}>{children}</AdminShell>;
}
