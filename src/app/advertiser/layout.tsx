import type { Metadata } from "next";
import { connection } from "next/server";
import Link from "next/link";
import { redirect } from "next/navigation";
import AdvertiserShell from "@/components/advertiser/AdvertiserShell";
import { getSessionUser, isAuthConfigured } from "@/lib/server/auth";

export const metadata: Metadata = {
  title: "Advertiser | Orindle",
  robots: { index: false, follow: false },
};

// Session-dependent route: render on the server for the signed-in advertiser.
export const instant = false;

export default async function Layout({ children }: { children: React.ReactNode }) {
  // Request-time only: the closed/setup branch must never be baked into static HTML.
  await connection();

  if (!isAuthConfigured()) {
    return (
      <main className="mx-auto flex min-h-screen max-w-[640px] flex-col justify-center px-6 py-16">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-muted">Orindle</p>
        <h1 className="mt-3 text-[28px] font-bold leading-tight tracking-tight text-ink">
          Advertiser accounts are not open yet
        </h1>
        <p className="mt-3 text-[15px] leading-relaxed text-ink-secondary">
          The advertiser workspace requires Supabase Auth, which is not configured on this
          deployment. Advertising enquiries are welcome by email until accounts open.
        </p>
        <div className="mt-6 flex gap-3">
          <Link href="/advertise" className="admin-button inline-flex">
            Advertising information
          </Link>
          <Link href="/contact" className="admin-button inline-flex">
            Contact us
          </Link>
        </div>
      </main>
    );
  }

  const user = await getSessionUser();
  if (!user) redirect("/login?next=%2Fadvertiser");
  return <AdvertiserShell>{children}</AdvertiserShell>;
}
