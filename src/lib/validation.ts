import type { AuthFormMode, ContactSubmission } from "./types";

/**
 * Shared client-safe validation rules — used by the browser forms for instant
 * feedback AND by the Stage 4 server routes (same rules, both sides).
 */

export type ContactFieldErrors = Partial<Record<keyof ContactSubmission, string>>;

export function validateContact(
  input: Partial<ContactSubmission>,
): ContactFieldErrors {
  const errors: ContactFieldErrors = {};

  const name = (input.name ?? "").trim();
  if (!name) errors.name = "Please enter your name.";
  else if (name.length > 120) errors.name = "Name must be 120 characters or fewer.";

  const email = (input.email ?? "").trim();
  if (!email) errors.email = "Please enter your email address.";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254)
    errors.email = "Please enter a valid email address.";

  if (!input.subject) errors.subject = "Please choose a reason for contacting us.";

  const message = (input.message ?? "").trim();
  if (!message) errors.message = "Please enter your message.";
  else if (message.length < 20)
    errors.message = "Please write at least 20 characters so we can help effectively.";
  else if (message.length > 5000)
    errors.message = "Message must be 5000 characters or fewer.";

  // Honeypot: must remain empty (server enforces this in Stage 4 too).
  if ((input.website ?? "").trim() !== "") {
    errors.website = "Submission rejected.";
  }

  return errors;
}

export function validateAuth(
  mode: AuthFormMode,
  input: { email?: string; password?: string; name?: string },
): Record<string, string> {
  const errors: Record<string, string> = {};
  const email = (input.email ?? "").trim();
  if (!email) errors.email = "Email is required.";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254)
    errors.email = "Enter a valid email address.";

  if (mode !== "forgot-password") {
    const password = input.password ?? "";
    if (!password) errors.password = "Password is required.";
    else if (password.length < 8)
      errors.password = "Password must be at least 8 characters.";
    else if (password.length > 128)
      errors.password = "Password must be 128 characters or fewer.";
  }

  if (mode === "signup") {
    const name = (input.name ?? "").trim();
    if (!name) errors.name = "Please enter your name.";
    else if (name.length > 120) errors.name = "Name must be 120 characters or fewer.";
  }

  return errors;
}
