import { ImageResponse } from "next/og";
import { SITE_TAGLINE } from "@/lib/content";

export const alt = "Orindle News";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Default social card — original typography-based artwork, no stock imagery. */
export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#F4F4F4",
          padding: 72,
          borderTop: "14px solid #2864D9",
        }}
      >
        <div style={{ display: "flex", alignItems: "baseline", gap: 16 }}>
          <span
            style={{
              fontSize: 64,
              fontWeight: 700,
              color: "#111111",
              letterSpacing: -1.5,
            }}
          >
            Orindle
          </span>
          <span
            style={{
              fontSize: 64,
              fontWeight: 600,
              color: "#2864D9",
              letterSpacing: -1.5,
            }}
          >
            News
          </span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <span
            style={{
              fontSize: 44,
              lineHeight: 1.25,
              fontWeight: 700,
              color: "#111111",
              maxWidth: 950,
            }}
          >
            {SITE_TAGLINE}
          </span>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 14,
              color: "#737373",
              fontSize: 26,
            }}
          >
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: 10,
                backgroundColor: "#111111",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#FFFFFF",
                fontSize: 30,
                fontWeight: 700,
              }}
            >
              O
            </div>
            <span>orindle.com · Orindle Editorial Team</span>
          </div>
        </div>
      </div>
    ),
    size,
  );
}
