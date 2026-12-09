import { describe, expect, it } from "vitest";
import {
  MAX_CREATIVE_BYTES,
  detectImageType,
  isApprovableDestination,
  jpegSize,
  pngSize,
  validateCreativeBytes,
  webpSize,
} from "./upload";

function png(width: number, height: number, extra = 0): Uint8Array {
  const bytes = new Uint8Array(26 + extra);
  bytes.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a], 0);
  const view = new DataView(bytes.buffer);
  view.setUint32(16, width);
  view.setUint32(20, height);
  return bytes;
}

function jpeg(width: number, height: number): Uint8Array {
  const bytes = new Uint8Array(24);
  bytes.set([0xff, 0xd8, 0xff, 0xc0, 0x00, 0x11, 0x08], 0);
  bytes[7] = (height >> 8) & 0xff;
  bytes[8] = height & 0xff;
  bytes[9] = (width >> 8) & 0xff;
  bytes[10] = width & 0xff;
  return bytes;
}

function webpVp8x(width: number, height: number): Uint8Array {
  const bytes = new Uint8Array(30);
  bytes.set([0x52, 0x49, 0x46, 0x46], 0);
  bytes.set([0x57, 0x45, 0x42, 0x50], 8);
  bytes.set([0x56, 0x50, 0x38, 0x58], 12);
  const w = width - 1;
  const h = height - 1;
  bytes[24] = w & 0xff;
  bytes[25] = (w >> 8) & 0xff;
  bytes[26] = (w >> 16) & 0xff;
  bytes[27] = h & 0xff;
  bytes[28] = (h >> 8) & 0xff;
  bytes[29] = (h >> 16) & 0xff;
  return bytes;
}

describe("creative validation", () => {
  it("sniffs the real format from bytes, not from a claimed MIME type", () => {
    expect(detectImageType(png(1280, 720))).toBe("image/png");
    expect(detectImageType(jpeg(1280, 720))).toBe("image/jpeg");
    expect(detectImageType(webpVp8x(1280, 720))).toBe("image/webp");
    expect(detectImageType(new Uint8Array([0x47, 0x49, 0x46]))).toBeNull();
  });

  it("reads PNG, JPEG and WebP dimensions", () => {
    expect(pngSize(png(1280, 720))).toEqual({ width: 1280, height: 720 });
    expect(jpegSize(jpeg(1600, 900))).toEqual({ width: 1600, height: 900 });
    expect(webpSize(webpVp8x(1280, 720))).toEqual({ width: 1280, height: 720 });
  });

  it("accepts an exact 16:9 PNG", () => {
    expect(validateCreativeBytes(png(1280, 720))).toEqual({
      ok: true,
      mime: "image/png",
      width: 1280,
      height: 720,
    });
  });

  it("rejects a wrong aspect ratio", () => {
    const result = validateCreativeBytes(png(1000, 1000));
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.message).toContain("16:9");
  });

  it("rejects oversized files before decoding", () => {
    const result = validateCreativeBytes(png(1280, 720, MAX_CREATIVE_BYTES));
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.message).toContain("500 KB");
  });

  it("rejects unknown formats", () => {
    expect(validateCreativeBytes(new Uint8Array([0x25, 0x50, 0x44, 0x46])).ok).toBe(false);
  });

  it("rejects banners that are too narrow", () => {
    expect(validateCreativeBytes(png(160, 90)).ok).toBe(false);
  });

  it("only approves https destinations on public hosts", () => {
    expect(isApprovableDestination("https://example.com/offer")).toBe(true);
    expect(isApprovableDestination("http://example.com")).toBe(false);
    expect(isApprovableDestination("https://user:pass@example.com")).toBe(false);
    expect(isApprovableDestination("https://127.0.0.1/")).toBe(false);
    expect(isApprovableDestination("javascript:alert(1)")).toBe(false);
    expect(isApprovableDestination("https://intranet")).toBe(false);
  });
});
