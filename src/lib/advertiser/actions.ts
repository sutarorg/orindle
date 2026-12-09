"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getSessionUser } from "@/lib/server/auth";
import { advertiserConfigured, privilegedClient } from "./data";
import {
  CREATIVE_BUCKET,
  isApprovableDestination,
  validateCreativeBytes,
} from "./upload";

/**
 * Advertiser mutations.
 *
 * Every action re-verifies the Supabase session server-side and scopes writes to
 * that user's own advertiser profile. Client-supplied ids are never trusted.
 */

export type ActionResult =
  | { status: "saved"; message: string }
  | { status: "unavailable"; message: string }
  | { status: "validation_error"; fieldErrors: Record<string, string> };

const profileSchema = z.object({
  companyName: z.string().trim().min(2).max(120),
  websiteUrl: z.url().max(500),
  description: z.string().trim().min(20).max(500),
  industry: z.string().trim().min(2).max(100),
  contactName: z.string().trim().min(2).max(120),
  contactEmail: z.email().max(254),
  countryCode: z.string().trim().min(2).max(60),
  publicLabel: z.string().trim().max(120).optional(),
});

export async function saveAdvertiserProfile(
  formData: FormData,
): Promise<ActionResult> {
  const user = await getSessionUser();
  if (!user) return { status: "unavailable", message: "Sign in again to save your profile." };
  if (!advertiserConfigured()) {
    return { status: "unavailable", message: "Profile storage is not configured on this deployment." };
  }

  const parsed = profileSchema.safeParse({
    companyName: formData.get("companyName"),
    websiteUrl: formData.get("websiteUrl"),
    description: formData.get("description"),
    industry: formData.get("industry"),
    contactName: formData.get("contactName"),
    contactEmail: formData.get("contactEmail"),
    countryCode: formData.get("countryCode"),
    publicLabel: formData.get("publicLabel") || undefined,
  });

  if (!parsed.success) {
    return {
      status: "validation_error",
      fieldErrors: Object.fromEntries(
        parsed.error.issues.map((issue) => [String(issue.path[0] ?? "form"), issue.message]),
      ),
    };
  }

  const client = privilegedClient();
  if (!client) return { status: "unavailable", message: "Profile storage is not configured." };

  const values = {
    company_name: parsed.data.companyName,
    website_url: parsed.data.websiteUrl,
    description: parsed.data.description,
    industry: parsed.data.industry,
    contact_name: parsed.data.contactName,
    contact_email: parsed.data.contactEmail,
    country_code: parsed.data.countryCode,
    public_label: parsed.data.publicLabel ?? null,
    updated_at: new Date().toISOString(),
  };

  const { data: existing } = await client
    .from("advertiser_profiles")
    .select("id")
    .eq("user_id", user.id)
    .maybeSingle();

  if (existing) {
    const { error } = await client
      .from("advertiser_profiles")
      .update(values)
      .eq("id", existing.id)
      .eq("user_id", user.id);
    if (error) return { status: "unavailable", message: "The profile could not be saved. Nothing changed." };
  } else {
    const { error } = await client
      .from("advertiser_profiles")
      .insert({ ...values, user_id: user.id, status: "pending" });
    if (error) return { status: "unavailable", message: "The profile could not be saved. Nothing changed." };

    // Advertiser role is granted by the trusted server path only.
    await client
      .from("user_roles")
      .upsert({ user_id: user.id, role: "advertiser" }, { onConflict: "user_id,role" });
  }

  revalidatePath("/advertiser");
  revalidatePath("/advertiser/profile");
  return { status: "saved", message: "Business profile saved. It is now used for moderation review." };
}

export async function submitCreative(formData: FormData): Promise<ActionResult> {
  const user = await getSessionUser();
  if (!user) return { status: "unavailable", message: "Sign in again to submit a creative." };
  if (!advertiserConfigured()) {
    return { status: "unavailable", message: "Creative storage is not configured on this deployment." };
  }

  const client = privilegedClient();
  if (!client) return { status: "unavailable", message: "Creative storage is not configured." };

  const { data: profile } = await client
    .from("advertiser_profiles")
    .select("id")
    .eq("user_id", user.id)
    .maybeSingle();
  if (!profile) {
    return { status: "unavailable", message: "Save your business profile before submitting a creative." };
  }

  const destination = String(formData.get("destinationUrl") ?? "").trim();
  const displayName = String(formData.get("displayName") ?? "").trim();
  const altText = String(formData.get("altText") ?? "").trim();
  const file = formData.get("file");

  const fieldErrors: Record<string, string> = {};
  if (!isApprovableDestination(destination)) {
    fieldErrors.destinationUrl = "Enter an https:// destination on a public domain.";
  }
  if (displayName.length < 2 || displayName.length > 120) {
    fieldErrors.displayName = "Enter the advertiser name shown with the banner (2–120 characters).";
  }
  if (altText.length < 5 || altText.length > 250) {
    fieldErrors.altText = "Describe the banner in 5–250 characters.";
  }
  if (!(file instanceof File)) {
    fieldErrors.file = "Choose a 16:9 PNG, JPEG or WebP banner.";
  }
  if (Object.keys(fieldErrors).length > 0) {
    return { status: "validation_error", fieldErrors };
  }

  const bytes = new Uint8Array(await (file as File).arrayBuffer());
  const validation = validateCreativeBytes(bytes);
  if (!validation.ok) {
    return { status: "validation_error", fieldErrors: { file: validation.message } };
  }

  const extension =
    validation.mime === "image/png" ? "png" : validation.mime === "image/jpeg" ? "jpg" : "webp";
  const path = `${profile.id}/${crypto.randomUUID()}.${extension}`;

  const upload = await client.storage
    .from(CREATIVE_BUCKET)
    .upload(path, bytes, { contentType: validation.mime, upsert: false });
  if (upload.error) {
    return { status: "unavailable", message: "The banner could not be stored. Nothing was submitted." };
  }

  const { data: creative, error: creativeError } = await client
    .from("ad_creatives")
    .insert({ advertiser_id: profile.id, status: "pending_review", current_version: 1 })
    .select("id")
    .single();
  if (creativeError || !creative) {
    await client.storage.from(CREATIVE_BUCKET).remove([path]);
    return { status: "unavailable", message: "The creative record could not be created. Nothing was submitted." };
  }

  const { error: versionError } = await client.from("ad_creative_versions").insert({
    creative_id: creative.id,
    version: 1,
    private_asset_path: path,
    destination_url: destination,
    display_name: displayName,
    alt_text: altText,
    mime_type: validation.mime,
    width: validation.width,
    height: validation.height,
  });
  if (versionError) {
    await client.from("ad_creatives").delete().eq("id", creative.id);
    await client.storage.from(CREATIVE_BUCKET).remove([path]);
    return { status: "unavailable", message: "The creative could not be submitted. Nothing was saved." };
  }

  revalidatePath("/advertiser/creatives");
  revalidatePath("/admin/advertising");
  return {
    status: "saved",
    message: "Banner submitted for moderation. It stays private until an administrator approves it.",
  };
}
