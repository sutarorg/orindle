import "server-only";

import type {
  AuthFormMode,
  AuthResult,
  ContactSubmission,
  ContactSubmissionResult,
} from "./types";
import { SITE } from "./content";
import { validateAuth, validateContact } from "./validation";

export { validateAuth, validateContact };

/**
 * Stage 1 integration contracts.
 *
 * The server implementation:
 *  - submitContact → stored in Supabase (`contact_submissions`) by POST /api/contact.
 *    No email vendor is used; the public page also offers a plain mailto: link to
 *    SITE.contactEmailPublic. When the database is not configured the result is
 *    truthfully `not_connected`, never a fake success.
 *  - submitAuth → Supabase Auth (email/password).
 */

export async function submitContact(
  input: ContactSubmission,
): Promise<ContactSubmissionResult> {
  const fieldErrors = validateContact(input);
  if (Object.keys(fieldErrors).length > 0) {
    return { status: "validation_error", fieldErrors };
  }
  // The route handler (POST /api/contact) owns persistence; this server function is
  // only used by tests and never reports success without a stored row.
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
  // Stage 4: Supabase Auth sign-in / signUp / resetPasswordForEmail.
  return { status: "not_connected" };
}

/** Real fallback path that works today: a plain email to the published address. */
export function contactMailtoHref(opts?: {
  subject?: ContactSubjectPrefill;
  body?: string;
}): string {
  const params = new URLSearchParams();
  if (opts?.subject) params.set("subject", opts.subject);
  if (opts?.body) params.set("body", opts.body);
  const qs = params.toString();
  return `mailto:${SITE.contactEmailPublic}${qs ? `?${qs}` : ""}`;
}

type ContactSubjectPrefill = string;
