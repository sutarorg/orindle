"use server";

import { headers } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { rateLimit } from "@/lib/rate-limit";
import { validateAuth } from "@/lib/validation";
import { safeAdminRedirect, safeAdvertiserRedirect } from "./redirects";

/**
 * Password sign-in for the private workspaces.
 *
 * The identity is verified by Supabase Auth (server-side) and the session cookie is
 * written through `@supabase/ssr`, so the browser never holds a token the server
 * would trust blindly. Role checks happen here *and* again in the admin layout.
 */

export type SignInResult =
  | { status: "ok"; redirectTo: string }
  | { status: "invalid_credentials" }
  | { status: "not_admin" }
  | { status: "not_configured" }
  | { status: "rate_limited"; retryAfterSeconds: number }
  | { status: "validation_error"; fieldErrors: Record<string, string> }
  | { status: "error" };

interface SignInInput {
  email: string;
  password: string;
  /** Where to go after a successful sign-in; sanitised server-side. */
  next?: string | null;
  /** Admin sign-in rejects accounts without the admin role and signs them out. */
  requireAdmin: boolean;
}

export async function signIn(input: SignInInput): Promise<SignInResult> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return { status: "not_configured" };

  const email = (input.email ?? "").trim();
  const fieldErrors = validateAuth("login", {
    email,
    password: input.password,
  });
  if (Object.keys(fieldErrors).length > 0) {
    return { status: "validation_error", fieldErrors };
  }

  // Brute-force protection: per-address window, plus a per-email window so a
  // distributed attempt on one account is also slowed down.
  const headerList = await headers();
  const ip =
    headerList.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const byIp = rateLimit(`signin:ip:${ip}`, 10, 5 * 60_000);
  if (!byIp.ok) {
    return {
      status: "rate_limited",
      retryAfterSeconds: byIp.retryAfterSeconds,
    };
  }
  const byEmail = rateLimit(
    `signin:email:${email.toLowerCase()}`,
    5,
    5 * 60_000,
  );
  if (!byEmail.ok) {
    return {
      status: "rate_limited",
      retryAfterSeconds: byEmail.retryAfterSeconds,
    };
  }

  const jar = await cookies();
  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => jar.getAll(),
      setAll: (values) => {
        for (const { name, value, options } of values)
          jar.set(name, value, options);
      },
    },
  });

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password: input.password,
  });
  if (error || !data.user) return { status: "invalid_credentials" };

  if (input.requireAdmin) {
    // RLS allows reading only your own role rows, so this is the caller's role.
    const { data: role, error: roleError } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", data.user.id)
      .eq("role", "admin")
      .maybeSingle();

    if (roleError) {
      await supabase.auth.signOut();
      return { status: "error" };
    }
    if (!role) {
      // Never leave a non-admin with a live session on the admin door.
      await supabase.auth.signOut();
      return { status: "not_admin" };
    }
  }

  return {
    status: "ok",
    redirectTo: input.requireAdmin
      ? safeAdminRedirect(input.next)
      : safeAdvertiserRedirect(input.next),
  };
}

/** Sign out from either workspace and return to the public site. */
export async function signOut(): Promise<void> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (url && key) {
    const jar = await cookies();
    const supabase = createServerClient(url, key, {
      cookies: {
        getAll: () => jar.getAll(),
        setAll: (values) => {
          for (const { name, value, options } of values)
            jar.set(name, value, options);
        },
      },
    });
    await supabase.auth.signOut();
  }
}

export type SignUpResult =
  | { status: "confirm_email" }
  | { status: "signed_in"; redirectTo: string }
  | { status: "already_registered" }
  | { status: "not_configured" }
  | { status: "rate_limited"; retryAfterSeconds: number }
  | { status: "validation_error"; fieldErrors: Record<string, string> }
  | { status: "error" };

/**
 * Advertiser self-service sign-up.
 *
 * The account is created through Supabase Auth; the advertiser *profile* and role are
 * created later, server-side, when the onboarding form is saved. Public sign-up can
 * never produce an administrator.
 */
export async function signUp(input: {
  name: string;
  email: string;
  password: string;
}): Promise<SignUpResult> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return { status: "not_configured" };

  const fieldErrors = validateAuth("signup", input);
  if (Object.keys(fieldErrors).length > 0) {
    return { status: "validation_error", fieldErrors };
  }

  const headerList = await headers();
  const ip =
    headerList.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const limit = rateLimit(`signup:ip:${ip}`, 5, 60 * 60_000);
  if (!limit.ok)
    return {
      status: "rate_limited",
      retryAfterSeconds: limit.retryAfterSeconds,
    };

  const jar = await cookies();
  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => jar.getAll(),
      setAll: (values) => {
        for (const { name, value, options } of values)
          jar.set(name, value, options);
      },
    },
  });

  const { data, error } = await supabase.auth.signUp({
    email: input.email.trim(),
    password: input.password,
    options: { data: { full_name: input.name.trim() } },
  });

  if (error) {
    const message = error.message.toLowerCase();
    if (message.includes("already") || message.includes("registered")) {
      return { status: "already_registered" };
    }
    return { status: "error" };
  }

  // With email confirmation enabled Supabase returns a user but no session.
  if (data.session) {
    return { status: "signed_in", redirectTo: "/advertiser" };
  }
  return { status: "confirm_email" };
}

/** Sends a Supabase password-recovery email. The link returns to /auth/callback. */
export async function requestPasswordReset(input: {
  email: string;
}): Promise<{
  status:
    "sent" | "not_configured" | "rate_limited" | "validation_error" | "error";
  retryAfterSeconds?: number;
  fieldErrors?: Record<string, string>;
}> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return { status: "not_configured" };

  const fieldErrors = validateAuth("forgot-password", input);
  if (Object.keys(fieldErrors).length > 0)
    return { status: "validation_error", fieldErrors };

  const headerList = await headers();
  const ip =
    headerList.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const limit = rateLimit(`reset:ip:${ip}`, 5, 60 * 60_000);
  if (!limit.ok)
    return {
      status: "rate_limited",
      retryAfterSeconds: limit.retryAfterSeconds,
    };

  const jar = await cookies();
  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => jar.getAll(),
      setAll: (values) => {
        for (const { name, value, options } of values)
          jar.set(name, value, options);
      },
    },
  });

  const origin = process.env.ORINDLE_SITE_ORIGIN ?? "";
  if (!origin) return { status: "error" };

  const { error } = await supabase.auth.resetPasswordForEmail(
    input.email.trim(),
    {
      redirectTo: `${origin}/auth/callback`,
    },
  );
  // Supabase intentionally does not reveal whether an address exists.
  if (error && error.status !== 429) return { status: "error" };
  return { status: "sent" };
}
