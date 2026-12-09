"use client";

import type {
  AuthFormMode,
  AuthResult,
  ContactSubmission,
  ContactSubmissionResult,
} from "./types";
import { SITE } from "./content";
import { validateAuth, validateContact } from "./validation";

/**
 * Browser-side entry points for the contact/auth integration contracts.
 *
 * Contact submissions post to /api/contact, which validates, rate-limits and stores
 * the message in Supabase. `sent` means the row was written; when the database is
 * not configured the UI offers a real pre-filled mailto: fallback instead.
 */

export async function submitContact(
  input: ContactSubmission,
): Promise<ContactSubmissionResult> {
  const fieldErrors = validateContact(input);
  if (Object.keys(fieldErrors).length > 0) {
    return { status: "validation_error", fieldErrors };
  }

  try {
    const response = await fetch("/api/contact", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        name: input.name,
        email: input.email,
        subject: input.subject,
        message: input.message,
        website: input.website ?? "",
        path: input.pagePath,
      }),
    });
    const payload = (await response.json().catch(() => null)) as
      | { status?: string; retryAfterSeconds?: number; fieldErrors?: Record<string, string> }
      | null;

    if (response.status === 429 || payload?.status === "rate_limited") {
      return { status: "rate_limited", retryAfterSeconds: payload?.retryAfterSeconds ?? 60 };
    }
    if (response.status === 400 && payload?.fieldErrors) {
      return {
        status: "validation_error",
        fieldErrors: payload.fieldErrors as Partial<Record<keyof ContactSubmission, string>>,
      };
    }
    if (payload?.status === "stored") {
      return { status: "sent", messageId: "stored" };
    }
    // 503 not_configured / 500 error: the UI falls back to the mailto: link.
    return { status: "not_connected" };
  } catch {
    return { status: "not_connected" };
  }
}

export async function submitAuth(
  mode: AuthFormMode,
  input: { email?: string; password?: string; name?: string },
): Promise<AuthResult> {
  const fieldErrors = validateAuth(mode, input);
  if (Object.keys(fieldErrors).length > 0) {
    return { status: "validation_error", fieldErrors };
  }
  return { status: "not_connected" };
}

export function contactMailtoHref(opts?: { subject?: string; body?: string }): string {
  const params = new URLSearchParams();
  if (opts?.subject) params.set("subject", opts.subject);
  if (opts?.body) params.set("body", opts.body);
  const qs = params.toString();
  return `mailto:${SITE.contactEmailPublic}${qs ? `?${qs}` : ""}`;
}
