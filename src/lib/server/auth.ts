import "server-only";

import { redirect } from "next/navigation";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { logMissingEnvironment, resolveSupabaseConfig } from "./env";

/**
 * Server-side identity and role checks.
 *
 * Identity comes from Supabase Auth, verified against the Auth server
 * (`getUser()`), never from a client-supplied id or a browser session object.
 * Roles live in `public.user_roles`, which no client can write.
 */

export interface SessionUser {
  id: string;
  email: string | null;
}

/**
 * Auth is configured when a project URL and an anon/publishable key resolve at
 * **runtime** (see `env.ts` for the accepted aliases and why the lookup is dynamic).
 */
export function isAuthConfigured(): boolean {
  return resolveSupabaseConfig().authReady;
}

async function serverClient() {
  const { url, anonKey: key } = resolveSupabaseConfig();
  if (!url || !key) {
    logMissingEnvironment("auth");
    return null;
  }
  const jar = await cookies();
  return createServerClient(url, key, {
    cookies: {
      getAll: () => jar.getAll(),
      setAll: (values) => {
        try {
          for (const { name, value, options } of values) jar.set(name, value, options);
        } catch {
          /* called from a Server Component render: the proxy refreshes instead */
        }
      },
    },
  });
}

/** Verified current user, or null when signed out / not configured. */
export async function getSessionUser(): Promise<SessionUser | null> {
  const client = await serverClient();
  if (!client) return null;
  const { data, error } = await client.auth.getUser();
  if (error || !data.user) return null;
  return { id: data.user.id, email: data.user.email ?? null };
}

/** True only when the verified user holds the admin role. */
export async function hasRole(userId: string, role: "admin" | "advertiser"): Promise<boolean> {
  const client = await serverClient();
  if (!client) return false;
  const { data, error } = await client
    .from("user_roles")
    .select("role")
    .eq("user_id", userId)
    .eq("role", role)
    .maybeSingle();
  if (error) return false;
  return Boolean(data);
}

/**
 * Guard for /admin pages and admin API routes.
 * - not signed in  → redirect to /admin/login?next=…
 * - signed in, not admin → null (caller renders a truthful 403, never data)
 */
export async function requireAdmin(nextPath: string): Promise<SessionUser | null> {
  const user = await getSessionUser();
  if (!user) redirect(`/admin/login?next=${encodeURIComponent(nextPath)}`);
  if (!(await hasRole(user.id, "admin"))) return null;
  return user;
}

/** Guard for /advertiser pages. Returns the verified advertiser or null. */
export async function requireAdvertiser(
  nextPath: string,
): Promise<SessionUser | null> {
  const user = await getSessionUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(nextPath)}`);
  return user;
}
