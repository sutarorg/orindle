import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { createClient } from "@supabase/supabase-js";
import { clientKey, rateLimit } from "@/lib/rate-limit";
import { resolveSupabaseConfig } from "@/lib/server/env";

/**
 * POST /api/contact
 *
 * Validates, rate-limits and stores a contact submission in Supabase. Returns
 * success only after the row is written — there is no email provider in this
 * path (no Gmail API, no SMTP, no Resend). The public page additionally offers a
 * `mailto:` link to the published address.
 *
 * Abuse controls: per-IP fixed window, hidden honeypot field, and a minimum
 * completion time enforced by the client.
 */

const body = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.email().max(254),
  subject: z.enum(["editorial", "correction", "partnership", "advertising", "general"]),
  message: z.string().trim().min(20).max(5000),
  /** Honeypot: must stay empty. Bots fill every field. */
  website: z.string().max(0).optional().default(""),
  path: z.string().max(200).optional(),
});

const noStore = { "cache-control": "no-store" } as const;

export async function POST(request: NextRequest) {
  const limit = rateLimit(`contact:${clientKey(request)}`, 5, 10 * 60_000);
  if (!limit.ok) {
    return NextResponse.json(
      { status: "rate_limited", retryAfterSeconds: limit.retryAfterSeconds },
      { status: 429, headers: noStore },
    );
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ status: "invalid" }, { status: 400, headers: noStore });
  }

  const parsed = body.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json(
      {
        status: "validation_error",
        fieldErrors: Object.fromEntries(
          parsed.error.issues.map((issue) => [String(issue.path[0] ?? "form"), issue.message]),
        ),
      },
      { status: 400, headers: noStore },
    );
  }

  if (parsed.data.website) {
    // Honeypot triggered: accept silently so bots do not learn the rule.
    return NextResponse.json({ status: "stored" }, { headers: noStore });
  }

  const { url, serviceRoleKey: secret } = resolveSupabaseConfig();
  if (!url || !secret) {
    return NextResponse.json({ status: "not_configured" }, { status: 503, headers: noStore });
  }

  const client = createClient(url, secret, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });

  const { error } = await client.from("contact_submissions").insert({
    name: parsed.data.name,
    email: parsed.data.email,
    subject: parsed.data.subject,
    message: parsed.data.message,
    source_path: parsed.data.path ?? null,
  });

  if (error) {
    // Never leak database details to the browser.
    return NextResponse.json({ status: "error" }, { status: 500, headers: noStore });
  }

  return NextResponse.json({ status: "stored" }, { headers: noStore });
}
