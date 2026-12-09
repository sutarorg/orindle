"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import type { AuthFormMode } from "@/lib/types";
import { submitAuth } from "@/lib/services-client";

interface AuthFormProps {
  mode: AuthFormMode;
}

const HEADINGS: Record<AuthFormMode, { title: string; blurb: string }> = {
  login: {
    title: "Advertiser login",
    blurb: "Access your Orindle advertising membership, creatives and reports.",
  },
  signup: {
    title: "Create advertiser account",
    blurb: "Join the shared advertising membership — $99 USD/month, up to 20 active members at launch.",
  },
  "forgot-password": {
    title: "Reset your password",
    blurb: "We'll email you a secure reset link once account services are connected.",
  },
};

/**
 * Advertiser authentication UI. Stage 1 performs real client-side validation and
 * truthfully reports that authentication connects in Stage 4 (Supabase Auth) —
 * it never fakes a successful sign-in. Google sign-in appears only when configured.
 */
export default function AuthForm({ mode }: AuthFormProps) {
  const [values, setValues] = useState({ name: "", email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [notice, setNotice] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const heading = HEADINGS[mode];

  function set(key: keyof typeof values, value: string) {
    setValues((v) => ({ ...v, [key]: value }));
    if (fieldErrors[key]) {
      setFieldErrors((e) => {
        const next = { ...e };
        delete next[key];
        return next;
      });
    }
    setNotice(null);
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setNotice(null);

    const result = await submitAuth(mode, values);
    setSubmitting(false);

    if (result.status === "validation_error") {
      setFieldErrors(result.fieldErrors);
      const first = Object.keys(result.fieldErrors)[0];
      document.getElementById(`auth-${first}`)?.focus();
      return;
    }
    setFieldErrors({});

    if (result.status === "ok") {
      window.location.assign(result.redirectTo ?? "/advertiser");
      return;
    }
    if (result.status === "invalid_credentials") {
      setNotice("That email and password combination was not accepted. Check both and try again.");
      return;
    }
    if (result.status === "confirm_email") {
      setNotice(
        mode === "forgot-password"
          ? "If an account exists for that address, a password-reset link is on its way."
          : "Check your inbox to confirm your email address, then sign in. Nothing else is needed.",
      );
      return;
    }
    if (result.status === "rate_limited") {
      setNotice(
        `Too many attempts. Try again in ${Math.ceil(result.retryAfterSeconds / 60)} minute(s).`,
      );
      return;
    }
    setNotice(
      "Account services are not configured on this deployment yet. No credentials were sent or stored — email us and we will set you up manually.",
    );
  }

  return (
    <div className="rounded-card border border-line bg-surface p-6 sm:p-8">
      <h1 className="text-[24px] font-bold tracking-tight text-ink sm:text-[28px]">
        {heading.title}
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-ink-secondary">{heading.blurb}</p>

      <form onSubmit={onSubmit} noValidate className="mt-6 space-y-4">
        {mode === "signup" && (
          <div>
            <label htmlFor="auth-name" className="block text-[13px] font-semibold text-ink">
              Name <span aria-hidden="true" className="text-error">*</span>
            </label>
            <input
              id="auth-name"
              type="text"
              maxLength={120}
              autoComplete="name"
              className="field-input mt-1.5"
              value={values.name}
              onChange={(e) => set("name", e.target.value)}
              aria-invalid={fieldErrors.name ? true : undefined}
              aria-describedby={fieldErrors.name ? "auth-name-error" : undefined}
            />
            {fieldErrors.name && (
              <p id="auth-name-error" role="alert" className="mt-1.5 text-[13px] font-medium text-error">
                {fieldErrors.name}
              </p>
            )}
          </div>
        )}

        <div>
          <label htmlFor="auth-email" className="block text-[13px] font-semibold text-ink">
            Email <span aria-hidden="true" className="text-error">*</span>
          </label>
          <input
            id="auth-email"
            type="email"
            required
            maxLength={254}
            autoComplete="email"
            className="field-input mt-1.5"
            value={values.email}
            onChange={(e) => set("email", e.target.value)}
            aria-invalid={fieldErrors.email ? true : undefined}
            aria-describedby={fieldErrors.email ? "auth-email-error" : undefined}
          />
          {fieldErrors.email && (
            <p id="auth-email-error" role="alert" className="mt-1.5 text-[13px] font-medium text-error">
              {fieldErrors.email}
            </p>
          )}
        </div>

        {mode !== "forgot-password" && (
          <div>
            <div className="flex items-baseline justify-between gap-3">
              <label htmlFor="auth-password" className="block text-[13px] font-semibold text-ink">
                Password <span aria-hidden="true" className="text-error">*</span>
              </label>
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="text-[12px] font-semibold text-accent hover:underline underline-offset-2"
                aria-pressed={showPassword}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
            <input
              id="auth-password"
              type={showPassword ? "text" : "password"}
              required
              minLength={8}
              maxLength={128}
              autoComplete={mode === "signup" ? "new-password" : "current-password"}
              className="field-input mt-1.5"
              value={values.password}
              onChange={(e) => set("password", e.target.value)}
              aria-invalid={fieldErrors.password ? true : undefined}
              aria-describedby={fieldErrors.password ? "auth-password-error" : "auth-password-hint"}
            />
            {fieldErrors.password ? (
              <p id="auth-password-error" role="alert" className="mt-1.5 text-[13px] font-medium text-error">
                {fieldErrors.password}
              </p>
            ) : (
              <p id="auth-password-hint" className="mt-1.5 text-[12px] text-ink-muted">
                Minimum 8 characters.
              </p>
            )}
          </div>
        )}

        {notice && (
          <p
            role="status"
            className="rounded-[6px] border border-warning/40 bg-warning-soft p-3.5 text-[13px] leading-relaxed text-warning"
          >
            {notice}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex min-h-11 w-full items-center justify-center rounded-[5px] bg-accent px-6 text-sm font-semibold text-white transition-colors hover:bg-accent-strong disabled:opacity-60"
        >
          {submitting
            ? "Checking…"
            : mode === "login"
              ? "Log in"
              : mode === "signup"
                ? "Create account"
                : "Send reset link"}
        </button>
      </form>

      <div className="mt-5 space-y-2 border-t border-line pt-4 text-[13px]">
        {mode === "login" && (
          <>
            <p>
              <Link href="/forgot-password" className="font-semibold text-accent hover:underline">
                Forgot your password?
              </Link>
            </p>
            <p className="text-ink-secondary">
              New to Orindle advertising?{" "}
              <Link href="/signup" className="font-semibold text-accent hover:underline">
                Create an account
              </Link>
              .
            </p>
          </>
        )}
        {mode === "signup" && (
          <p className="text-ink-secondary">
            Already have an account?{" "}
            <Link href="/login" className="font-semibold text-accent hover:underline">
              Log in
            </Link>
            .
          </p>
        )}
        {mode === "forgot-password" && (
          <p className="text-ink-secondary">
            Remembered it?{" "}
            <Link href="/login" className="font-semibold text-accent hover:underline">
              Back to login
            </Link>
            .
          </p>
        )}
        <p className="text-ink-secondary">
          Looking for the publication?{" "}
          <Link href="/" className="font-semibold text-accent hover:underline">
            Go to Orindle News
          </Link>
          .
        </p>
      </div>
    </div>
  );
}
