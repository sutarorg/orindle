"use client";

/* eslint-disable @next/next/no-img-element -- local blob previews of a user-selected file cannot use the image optimizer. */

import { useActionState, useEffect, useState } from "react";
import { submitCreative, type ActionResult } from "@/lib/advertiser/actions";
import { MAX_CREATIVE_BYTES } from "@/lib/advertiser/upload";

const initialState: ActionResult | null = null;

/**
 * Banner submission. The browser checks the file size and previews it; the server
 * decodes the bytes, verifies the 16:9 ratio, stores the file privately and opens a
 * moderation record. Nothing is approved automatically.
 */
export default function CreativeForm() {
  const [result, formAction, pending] = useActionState(
    async (_previous: ActionResult | null, formData: FormData) => submitCreative(formData),
    initialState,
  );
  const [preview, setPreview] = useState<string | null>(null);
  const [clientError, setClientError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  const errors = result?.status === "validation_error" ? result.fieldErrors : {};

  return (
    <form action={formAction} className="advertiser-form" noValidate>
      <div className="admin-drop">
        <p className="admin-copy">
          Choose a PNG, JPEG or WebP banner at exactly 16:9 (for example 1280×720), up to{" "}
          {Math.round(MAX_CREATIVE_BYTES / 1024)} KB.
        </p>
        <label className="admin-button mt-3 inline-flex" htmlFor="creative-file">
          Choose image
        </label>
        <input
          id="creative-file"
          name="file"
          type="file"
          accept="image/png,image/jpeg,image/webp"
          className="sr-only"
          onChange={(event) => {
            const file = event.target.files?.[0];
            setClientError(null);
            if (preview) URL.revokeObjectURL(preview);
            if (!file) {
              setPreview(null);
              return;
            }
            if (file.size > MAX_CREATIVE_BYTES) {
              setClientError("That file is larger than 500 KB.");
              setPreview(null);
              event.target.value = "";
              return;
            }
            setPreview(URL.createObjectURL(file));
          }}
        />
      </div>

      {preview ? (
        <div className="mt-3">
          <p className="advertiser-label">Preview (not uploaded yet)</p>
          <div className="advertiser-preview">
            <img src={preview} alt="Selected banner preview" />
          </div>
        </div>
      ) : null}

      {clientError ? (
        <p role="alert" className="advertiser-error">
          {clientError}
        </p>
      ) : null}
      {errors.file ? (
        <p role="alert" className="advertiser-error">
          {errors.file}
        </p>
      ) : null}

      <div>
        <label className="advertiser-label" htmlFor="destinationUrl">
          Destination URL (required, https)
        </label>
        <input
          className="advertiser-field"
          id="destinationUrl"
          name="destinationUrl"
          type="url"
          maxLength={2048}
          required
          aria-invalid={errors.destinationUrl ? true : undefined}
        />
        {errors.destinationUrl ? (
          <p className="advertiser-error">{errors.destinationUrl}</p>
        ) : null}
      </div>

      <div>
        <label className="advertiser-label" htmlFor="displayName">
          Advertiser display name (required)
        </label>
        <input
          className="advertiser-field"
          id="displayName"
          name="displayName"
          maxLength={120}
          required
          aria-invalid={errors.displayName ? true : undefined}
        />
        {errors.displayName ? <p className="advertiser-error">{errors.displayName}</p> : null}
      </div>

      <div>
        <label className="advertiser-label" htmlFor="altText">
          Image alt text (required)
        </label>
        <textarea
          className="advertiser-field"
          id="altText"
          name="altText"
          rows={3}
          maxLength={250}
          required
          aria-invalid={errors.altText ? true : undefined}
        />
        {errors.altText ? <p className="advertiser-error">{errors.altText}</p> : null}
      </div>

      <div>
        <button className="admin-button primary" type="submit" disabled={pending}>
          {pending ? "Submitting…" : "Submit for review"}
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
