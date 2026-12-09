"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { signIn, type SignInResult } from "@/lib/server/auth-actions";
import { validateAuth } from "@/lib/validation";

/**
 * Administrator sign-in.
 *
 * - Client validation is for fast feedback only; the server action validates again,
 *   rate-limits, verifies the password with Supabase Auth and requires the `admin`
 *   role (a non-admin is signed straight back out).
 * - Nothing is stored locally: the session lives in an HTTP-only cookie written by
 *   the server.
 * - The form is disabled while a request is in flight, so a double submit cannot
 *   fire two sign-in attempts.
 */
export default function AdminLoginForm({ next }: { next: string }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const localErrors = validateAuth("login", { email, password });
    if (Object.keys(localErrors).length > 0) {
      setFieldErrors(localErrors);
      const first = Object.keys(localErrors)[0];
      document.getElementById(`admin-signin-${first}`)?.focus();
      return;
    }
    setFieldErrors({});

    startTransition(async () => {
      let result: SignInResult;
      try {
        result = await signIn({ email, password, next, requireAdmin: true });
      } catch {
        setError(
          "Sign-in could not be completed. Check your connection and try again.",
        );
        return;
      }

      switch (result.status) {
        case "ok":
          router.replace(result.redirectTo);
          router.refresh();
          return;
        case "validation_error":
          setFieldErrors(result.fieldErrors);
          return;
        case "invalid_credentials":
          setError("That email and password combination was not accepted.");
          return;
        case "not_admin":
          setError(
            "This account exists but does not hold administrator access. It has not been signed in here.",
          );
          return;
        case "rate_limited":
          setError(
            `Too many attempts. Try again in ${Math.ceil(result.retryAfterSeconds / 60)} minute(s).`,
          );
          return;
        case "not_configured":
          setError("Sign-in is not configured on this deployment.");
          return;
        default:
          setError(
            "Sign-in failed. Try again, and check the deployment logs if it keeps happening.",
          );
      }
    });
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-5">
      {error ? (
        <p
          role="alert"
          className="rounded-[6px] border border-error/40 bg-error/5 px-3 py-2 text-[13px] leading-relaxed text-error"
        >
          {error}
        </p>
      ) : null}

      <div>
        <label
          htmlFor="admin-signin-email"
          className="block text-[13px] font-semibold text-ink"
        >
          Email address
        </label>
        <input
          id="admin-signin-email"
          name="email"
          type="email"
          autoComplete="username"
          inputMode="email"
          required
          value={email}
          onChange={(event) => {
            setEmail(event.target.value);
            if (fieldErrors.email)
              setFieldErrors((previous) => ({ ...previous, email: "" }));
          }}
          aria-invalid={fieldErrors.email ? true : undefined}
          aria-describedby={
            fieldErrors.email ? "admin-signin-email-error" : undefined
          }
          className="mt-1.5 h-11 w-full rounded-[6px] border border-line bg-surface px-3 text-[15px] text-ink outline-none focus-visible:border-accent focus-visible:ring-2 focus-visible:ring-accent/30"
        />
        {fieldErrors.email ? (
          <p
            id="admin-signin-email-error"
            className="mt-1.5 text-[12px] text-error"
          >
            {fieldErrors.email}
          </p>
        ) : null}
      </div>

      <div>
        <div className="flex items-baseline justify-between gap-3">
          <label
            htmlFor="admin-signin-password"
            className="block text-[13px] font-semibold text-ink"
          >
            Password
          </label>
          <button
            type="button"
            className="text-[12px] font-semibold text-accent hover:underline"
            onClick={() => setShowPassword((value) => !value)}
            aria-pressed={showPassword}
          >
            {showPassword ? "Hide" : "Show"}
          </button>
        </div>
        <input
          id="admin-signin-password"
          name="password"
          type={showPassword ? "text" : "password"}
          autoComplete="current-password"
          required
          value={password}
          onChange={(event) => {
            setPassword(event.target.value);
            if (fieldErrors.password)
              setFieldErrors((previous) => ({ ...previous, password: "" }));
          }}
          aria-invalid={fieldErrors.password ? true : undefined}
          aria-describedby={
            fieldErrors.password ? "admin-signin-password-error" : undefined
          }
          className="mt-1.5 h-11 w-full rounded-[6px] border border-line bg-surface px-3 text-[15px] text-ink outline-none focus-visible:border-accent focus-visible:ring-2 focus-visible:ring-accent/30"
        />
        {fieldErrors.password ? (
          <p
            id="admin-signin-password-error"
            className="mt-1.5 text-[12px] text-error"
          >
            {fieldErrors.password}
          </p>
        ) : null}
      </div>

      <button
        type="submit"
        disabled={pending}
        className="inline-flex min-h-11 w-full items-center justify-center rounded-[6px] bg-ink px-4 text-[14px] font-semibold text-white transition-colors hover:bg-accent disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pending ? "Signing in…" : "Sign in to admin"}
      </button>

      <p className="text-[12.5px] leading-relaxed text-ink-muted">
        Administrator access is granted by the site owner. Advertiser accounts
        sign in at{" "}
        <Link
          href="/login"
          className="font-semibold text-accent hover:underline"
        >
          the advertiser login
        </Link>
        . Forgot your password? Contact{" "}
        <a
          href="mailto:tejassutar.business@gmail.com"
          className="font-semibold text-accent hover:underline"
        >
          tejassutar.business@gmail.com
        </a>
        .
      </p>
    </form>
  );
}
