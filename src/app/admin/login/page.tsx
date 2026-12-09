import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import AdminLoginForm from "@/components/admin/AdminLoginForm";
import { getSessionUser, hasRole, isAuthConfigured } from "@/lib/server/auth";
import EnvStatus from "@/components/admin/EnvStatus";
import { missingEnvFor } from "@/lib/server/env";
import { safeAdminRedirect } from "@/lib/server/redirects";

// Reads the session cookie, so it renders per request rather than being prerendered.
export const instant = false;

export const metadata: Metadata = {
  title: "Admin sign-in | Orindle",
  robots: { index: false, follow: false },
};

/**
 * Administrator sign-in.
 *
 * Deliberately *outside* the admin workspace route group so the guard cannot block
 * the door it redirects to. An already-authenticated administrator is sent straight
 * to the requested admin page.
 */
export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; reason?: string }>;
}) {
  // Read the session and the environment on every request, never at build time.
  await connection();

  const { next: rawNext, reason } = await searchParams;
  const next = safeAdminRedirect(rawNext);

  if (!isAuthConfigured()) {
    return (
      <main className="mx-auto flex min-h-screen w-full max-w-[440px] flex-col justify-center px-5 py-14">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-muted">
          Orindle
        </p>
        <h1 className="mt-3 text-[26px] font-bold leading-tight tracking-tight text-ink">
          Admin sign-in is not configured
        </h1>
        <p className="mt-3 text-[14.5px] leading-relaxed text-ink-secondary">
          This deployment has no Supabase Auth configuration, so no credentials can be
          checked here. Missing: <strong>{missingEnvFor("auth").join(", ")}</strong>. Add
          them in your hosting dashboard, apply the migrations in{" "}
          <code className="rounded bg-page px-1.5 py-0.5 text-[13px]">supabase/migrations</code>
          , then promote the first administrator (DEPLOYMENT.md §7).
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

  const user = await getSessionUser();
  if (user && (await hasRole(user.id, "admin"))) {
    redirect(next);
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-[440px] flex-col justify-center px-5 py-14">
      <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-muted">
        Orindle / Admin
      </p>
      <h1 className="mt-3 text-[27px] font-bold leading-tight tracking-tight text-ink">
        Sign in to the admin workspace
      </h1>
      <p className="mt-2 text-[14.5px] leading-relaxed text-ink-secondary">
        Editorial, advertising and billing operations for Orindle News.
        Administrator accounts only.
      </p>

      {reason === "expired" ? (
        <p
          role="status"
          className="mt-5 rounded-[6px] border border-line bg-page px-3 py-2 text-[13px] text-ink-secondary"
        >
          Your session expired. Sign in again to continue.
        </p>
      ) : null}

      <div className="mt-6 rounded-card border border-line bg-surface p-6">
        <AdminLoginForm next={next} />
      </div>

      <Link
        href="/"
        className="mt-6 text-[13px] font-semibold text-ink-muted hover:text-accent"
      >
        ← Back to Orindle News
      </Link>
    </main>
  );
}
