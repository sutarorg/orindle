"use client";

import { useActionState } from "react";
import { saveAdvertiserProfile, type ActionResult } from "@/lib/advertiser/actions";

interface Values {
  companyName: string;
  websiteUrl: string;
  description: string;
  industry: string;
  contactName: string;
  contactEmail: string;
  countryCode: string;
  publicLabel: string;
}

const FIELDS: Array<{
  key: keyof Values;
  label: string;
  type?: string;
  max: number;
  multiline?: boolean;
  optional?: boolean;
}> = [
  { key: "companyName", label: "Business or company name", max: 120 },
  { key: "websiteUrl", label: "Business website", type: "url", max: 500 },
  { key: "description", label: "Short business description", max: 500, multiline: true },
  { key: "industry", label: "Industry or category", max: 100 },
  { key: "contactName", label: "Contact name", max: 120 },
  { key: "contactEmail", label: "Contact email", type: "email", max: 254 },
  { key: "countryCode", label: "Country or region", max: 60 },
  { key: "publicLabel", label: "Public advertiser label", max: 120, optional: true },
];

const initialState: ActionResult | null = null;

export default function ProfileForm({
  initial,
  saved,
}: {
  initial: Values | null;
  saved?: string;
}) {
  const [result, formAction, pending] = useActionState(
    async (_previous: ActionResult | null, formData: FormData) =>
      saveAdvertiserProfile(formData),
    initialState,
  );

  const values: Values =
    initial ?? {
      companyName: "",
      websiteUrl: "",
      description: "",
      industry: "",
      contactName: "",
      contactEmail: "",
      countryCode: "",
      publicLabel: "",
    };
  const errors = result?.status === "validation_error" ? result.fieldErrors : {};

  return (
    <form action={formAction} className="advertiser-form" noValidate>
      {saved ? (
        <p role="status" className="advertiser-status">
          {saved}
        </p>
      ) : null}

      {FIELDS.map((field) => {
        const id = `profile-${field.key}`;
        const error = errors[field.key];
        const common = {
          id,
          name: field.key,
          required: !field.optional,
          maxLength: field.max,
          defaultValue: values[field.key],
          "aria-invalid": error ? true : undefined,
          "aria-describedby": error ? `${id}-error` : undefined,
          className: "advertiser-field",
        };
        return (
          <div key={field.key}>
            <label className="advertiser-label" htmlFor={id}>
              {field.label} {field.optional ? "(optional)" : "(required)"}
            </label>
            {field.multiline ? (
              <textarea {...common} rows={4} />
            ) : (
              <input {...common} type={field.type ?? "text"} />
            )}
            {error ? (
              <p id={`${id}-error`} className="advertiser-error">
                {error}
              </p>
            ) : null}
          </div>
        );
      })}

      <div className="advertiser-actions">
        <button type="submit" className="admin-button primary" disabled={pending}>
          {pending ? "Saving…" : "Save profile"}
        </button>
      </div>

      {result?.status === "saved" ? (
        <p role="status" className="advertiser-status">
          {result.message}
        </p>
      ) : null}
      {result?.status === "unavailable" ? (
        <p role="alert" className="advertiser-error">
          {result.message}
        </p>
      ) : null}
    </form>
  );
}
