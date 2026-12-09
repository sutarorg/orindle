/**
 * Server-side creative validation.
 *
 * Trusted decoding rules for an uploaded banner: the file's *bytes* decide the
 * format (a client-supplied MIME type or extension is never trusted), the image
 * must decode to real 16:9 dimensions, and the byte budget is enforced before any
 * storage write.
 */

export const MAX_CREATIVE_BYTES = 500 * 1024;
export const MIN_CREATIVE_WIDTH = 320;
export const MAX_CREATIVE_WIDTH = 3840;
/** Allowed deviation from an exact 16:9 frame (≈1 px at 1280 px wide). */
export const ASPECT_TOLERANCE = 0.01;
export const CREATIVE_BUCKET = "ad-creatives";

export type ImageMime = "image/png" | "image/jpeg" | "image/webp";

/** Sniff the container format from the first bytes. */
export function detectImageType(bytes: Uint8Array): ImageMime | null {
  if (bytes.length >= 8) {
    const png = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
    if (png.every((value, index) => bytes[index] === value)) return "image/png";
  }
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return "image/jpeg";
  }
  if (
    bytes.length >= 12 &&
    String.fromCharCode(...bytes.slice(0, 4)) === "RIFF" &&
    String.fromCharCode(...bytes.slice(8, 12)) === "WEBP"
  ) {
    return "image/webp";
  }
  return null;
}

/** PNG dimensions live in the IHDR chunk. */
export function pngSize(bytes: Uint8Array): { width: number; height: number } | null {
  if (bytes.length < 24) return null;
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  return { width: view.getUint32(16), height: view.getUint32(20) };
}

/** JPEG dimensions from the first SOF marker. */
export function jpegSize(bytes: Uint8Array): { width: number; height: number } | null {
  let offset = 2;
  while (offset + 9 < bytes.length) {
    if (bytes[offset] !== 0xff) {
      offset += 1;
      continue;
    }
    const marker = bytes[offset + 1];
    const length = (bytes[offset + 2] << 8) | bytes[offset + 3];
    if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
      const height = (bytes[offset + 5] << 8) | bytes[offset + 6];
      const width = (bytes[offset + 7] << 8) | bytes[offset + 8];
      return { width, height };
    }
    offset += 2 + length;
  }
  return null;
}

/** WebP dimensions for VP8, VP8L and VP8X variants. */
export function webpSize(bytes: Uint8Array): { width: number; height: number } | null {
  if (bytes.length < 30) return null;
  const chunk = String.fromCharCode(...bytes.slice(12, 16));
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (chunk === "VP8X") {
    const width = 1 + (bytes[24] | (bytes[25] << 8) | (bytes[26] << 16));
    const height = 1 + (bytes[27] | (bytes[28] << 8) | (bytes[29] << 16));
    return { width, height };
  }
  if (chunk === "VP8 ") {
    const width = view.getUint16(26, true) & 0x3fff;
    const height = view.getUint16(28, true) & 0x3fff;
    return { width, height };
  }
  if (chunk === "VP8L") {
    const bits = bytes[21] | (bytes[22] << 8) | (bytes[23] << 16) | (bytes[24] << 24);
    return { width: (bits & 0x3fff) + 1, height: ((bits >> 14) & 0x3fff) + 1 };
  }
  return null;
}

export type CreativeValidation =
  | { ok: true; mime: ImageMime; width: number; height: number }
  | { ok: false; message: string };

/** Full server-side validation of a submitted banner. */
export function validateCreativeBytes(bytes: Uint8Array): CreativeValidation {
  if (bytes.length === 0) return { ok: false, message: "The uploaded file is empty." };
  if (bytes.length > MAX_CREATIVE_BYTES) {
    return { ok: false, message: "Banners must be 500 KB or smaller." };
  }
  const mime = detectImageType(bytes);
  if (!mime) return { ok: false, message: "Only PNG, JPEG or WebP images are accepted." };

  const size =
    mime === "image/png"
      ? pngSize(bytes)
      : mime === "image/jpeg"
        ? jpegSize(bytes)
        : webpSize(bytes);
  if (!size || !size.width || !size.height) {
    return { ok: false, message: "The image dimensions could not be read." };
  }
  if (size.width < MIN_CREATIVE_WIDTH || size.width > MAX_CREATIVE_WIDTH) {
    return {
      ok: false,
      message: `Banner width must be between ${MIN_CREATIVE_WIDTH} and ${MAX_CREATIVE_WIDTH} pixels.`,
    };
  }
  const ratio = size.width / size.height;
  if (Math.abs(ratio - 16 / 9) > ASPECT_TOLERANCE) {
    return { ok: false, message: "Banners must be exactly 16:9 (for example 1280×720)." };
  }
  return { ok: true, mime, width: size.width, height: size.height };
}

/** Destination rules: HTTPS only, public host, no credentials, no IP literals. */
export function isApprovableDestination(value: string): boolean {
  try {
    const url = new URL(value);
    if (url.protocol !== "https:") return false;
    if (url.username || url.password) return false;
    const host = url.hostname.toLowerCase();
    if (!host.includes(".")) return false;
    if (/^[0-9.]+$/.test(host)) return false;
    return true;
  } catch {
    return false;
  }
}
