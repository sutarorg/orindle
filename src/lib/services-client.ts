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
 * Stage 1 behavior (honest, no fake success):
 *  - validation runs locally with the shared rules;
 *  - submitContact reports `not_connected` because the Gmail API backend ships
 *    in Stage 4; the UI then offers a real pre-filled mailto: fallback.
 *  - submitAuth reports `not_connected` because Supabase Auth ships in Stage 4.
 *
 * Stage 4 replaces the fetch bodies with real POST /api/contact and Supabase Auth
 * calls — result shapes stay identical (docs/orindle/DATA_CONTRACTS.md).
 */

export async function submitContact(
  input: ContactSubmission,
): Promise<ContactSubmissionResult> {
  const fieldErrors = validateContact(input);
  if (Object.keys(fieldErrors).length > 0) {
    return { status: "validation_error", fieldErrors };
  }
  return { status: "not_connected" };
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
