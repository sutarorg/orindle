"use client";

import { useState, type FormEvent } from "react";
import type { ContactSubmission, ContactSubject } from "@/lib/types";
import { validateContact } from "@/lib/validation";
import { contactMailtoHref, submitContact } from "@/lib/services-client";

const SUBJECT_OPTIONS: { value: ContactSubject; label: string }[] = [
  { value: "editorial", label: "Editorial feedback" },
  { value: "correction", label: "Correction request" },
  { value: "partnership", label: "Partnership enquiry" },
  { value: "advertising", label: "Advertising enquiry" },
  { value: "general", label: "General enquiry" },
];

type Status =
  | { kind: "idle" }
  | { kind: "submitting" }
  | { kind: "not_connected"; fallbackHref: string }
  | { kind: "error"; message: string };

/**
 * Complete contact interface with accessible validation.
 * Stage 1: submission honestly reports that backend delivery is not connected yet
 * (Stage 4 wires the Gmail API) and offers a real working fallback — a pre-filled
 * email to the published address.
 */
export default function ContactForm() {
  const [values, setValues] = useState({
    name: "",
    email: "",
    subject: "" as ContactSubject | "",
    message: "",
    website: "", // honeypot
  });
  const [fieldErrors, setFieldErrors] = useState<
    Partial<Record<keyof ContactSubmission, string>>
  >({});
  const [status, setStatus] = useState<Status>({ kind: "idle" });

  function set<K extends keyof typeof values>(key: K, value: string) {
    setValues((v) => ({ ...v, [key]: value }));
    if (fieldErrors[key]) {
      setFieldErrors((e) => ({ ...e, [key]: undefined }));
    }
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setStatus({ kind: "submitting" });

    const submission: ContactSubmission = {
      name: values.name,
      email: values.email,
      subject: values.subject as ContactSubject,
      message: values.message,
      website: values.website,
      pagePath: "/contact",
    };

    const errors = validateContact(submission);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setStatus({ kind: "idle" });
      // Move focus to first invalid field for screen-reader users.
      const firstKey = Object.keys(errors)[0];
      document.getElementById(`contact-${firstKey}`)?.focus();
      return;
    }

    setFieldErrors({});
    const result = await submitContact(submission);

    if (result.status === "not_connected") {
      const fallbackHref = contactMailtoHref({
        subject: `Orindle ${SUBJECT_OPTIONS.find((s) => s.value === submission.subject)?.label ?? "enquiry"}: ${submission.name}`,
        body: `From: ${submission.name} <${submission.email}>\n\n${submission.message}`,
      });
      setStatus({ kind: "not_connected", fallbackHref });
      return;
    }
    if (result.status === "validation_error") {
      setFieldErrors(result.fieldErrors);
      setStatus({ kind: "idle" });
      return;
    }
    if (result.status === "rate_limited") {
      setStatus({
        kind: "error",
        message: `Too many submissions — please try again in ${Math.ceil(result.retryAfterSeconds / 60)} minute(s).`,
      });
      return;
    }
    // "sent" is only reachable once Stage 4's Gmail integration accepts the message.
    setStatus({ kind: "idle" });
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5">
      {/* Honeypot — hidden from real users, checked by validation + Stage 4 server */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor="contact-website">Leave this field empty</label>
        <input
          id="contact-website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={values.website}
          onChange={(e) => set("website", e.target.value)}
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="contact-name" className="block text-[13px] font-semibold text-ink">
            Name <span aria-hidden="true" className="text-error">*</span>
          </label>
          <input
            id="contact-name"
            name="name"
            type="text"
            required
            maxLength={120}
            autoComplete="name"
            className="field-input mt-1.5"
            value={values.name}
            onChange={(e) => set("name", e.target.value)}
            aria-invalid={fieldErrors.name ? true : undefined}
            aria-describedby={fieldErrors.name ? "contact-name-error" : undefined}
          />
          {fieldErrors.name && (
            <p id="contact-name-error" role="alert" className="mt-1.5 text-[13px] font-medium text-error">
              {fieldErrors.name}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="contact-email" className="block text-[13px] font-semibold text-ink">
            Email <span aria-hidden="true" className="text-error">*</span>
          </label>
          <input
            id="contact-email"
            name="email"
            type="email"
            required
            maxLength={254}
            autoComplete="email"
            className="field-input mt-1.5"
            value={values.email}
            onChange={(e) => set("email", e.target.value)}
            aria-invalid={fieldErrors.email ? true : undefined}
            aria-describedby={fieldErrors.email ? "contact-email-error" : undefined}
          />
          {fieldErrors.email && (
            <p id="contact-email-error" role="alert" className="mt-1.5 text-[13px] font-medium text-error">
              {fieldErrors.email}
            </p>
          )}
        </div>
      </div>

      <div>
        <label htmlFor="contact-subject" className="block text-[13px] font-semibold text-ink">
          Reason for contacting <span aria-hidden="true" className="text-error">*</span>
        </label>
        <select
          id="contact-subject"
          name="subject"
          required
          className="field-input mt-1.5"
          value={values.subject}
          onChange={(e) => set("subject", e.target.value)}
          aria-invalid={fieldErrors.subject ? true : undefined}
          aria-describedby={fieldErrors.subject ? "contact-subject-error" : undefined}
        >
          <option value="">Choose a reason…</option>
          {SUBJECT_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        {fieldErrors.subject && (
          <p id="contact-subject-error" role="alert" className="mt-1.5 text-[13px] font-medium text-error">
            {fieldErrors.subject}
          </p>
        )}
      </div>

      <div>
        <div className="flex items-baseline justify-between gap-3">
          <label htmlFor="contact-message" className="block text-[13px] font-semibold text-ink">
            Message <span aria-hidden="true" className="text-error">*</span>
          </label>
          <span
            className={`text-[12px] tabular-nums ${values.message.length > 5000 ? "text-error" : "text-ink-muted"}`}
            aria-live="polite"
          >
            {values.message.length}/5000
          </span>
        </div>
        <textarea
          id="contact-message"
          name="message"
          required
          rows={7}
          minLength={20}
          maxLength={5200}
          className="field-input mt-1.5 resize-y"
          value={values.message}
          onChange={(e) => set("message", e.target.value)}
          aria-invalid={fieldErrors.message ? true : undefined}
          aria-describedby={fieldErrors.message ? "contact-message-error" : "contact-message-hint"}
        />
        {fieldErrors.message ? (
          <p id="contact-message-error" role="alert" className="mt-1.5 text-[13px] font-medium text-error">
            {fieldErrors.message}
          </p>
        ) : (
          <p id="contact-message-hint" className="mt-1.5 text-[12px] text-ink-muted">
            Minimum 20 characters. Please don&apos;t include passwords or payment details.
          </p>
        )}
      </div>

      <div className="rounded-[6px] border border-line bg-page/60 p-4 text-[13px] leading-relaxed text-ink-secondary">
        Your details are used only to respond to this enquiry. See our{" "}
        <a href="/privacy" className="font-semibold text-accent hover:underline">
          Privacy Policy
        </a>
        . This form is protected against automated abuse.
      </div>

      {status.kind === "not_connected" && (
        <div
          role="status"
          className="rounded-[6px] border border-warning/40 bg-warning-soft p-4 text-[14px] leading-relaxed text-warning"
        >
          <strong className="font-semibold">Your message hasn&apos;t been sent yet.</strong>{" "}
          Online delivery connects in our launch stage and isn&apos;t live on this build.
          You can reach the newsroom right now by email — the button below opens your
          mail app with everything filled in.
          <div className="mt-3 flex flex-wrap gap-3">
            <a
              href={status.fallbackHref}
              className="inline-flex min-h-11 items-center rounded-[5px] bg-accent px-4 text-sm font-semibold text-white hover:bg-accent-strong"
            >
              Open pre-filled email
            </a>
            <button
              type="button"
              onClick={() => setStatus({ kind: "idle" })}
              className="inline-flex min-h-11 items-center rounded-[5px] border border-warning/50 bg-surface px-4 text-sm font-semibold text-warning hover:bg-page"
            >
              Edit my message
            </button>
          </div>
        </div>
      )}

      {status.kind === "error" && (
        <p role="alert" className="rounded-[6px] border border-error/40 bg-[#FDF3F2] p-3 text-sm font-medium text-error">
          {status.message}
        </p>
      )}

      <button
        type="submit"
        disabled={status.kind === "submitting"}
        className="inline-flex min-h-11 items-center justify-center rounded-[5px] bg-accent px-6 text-sm font-semibold text-white transition-colors hover:bg-accent-strong disabled:opacity-60"
      >
        {status.kind === "submitting" ? "Checking…" : "Send message"}
      </button>
    </form>
  );
}
