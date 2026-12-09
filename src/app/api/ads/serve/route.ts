import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { serveAd } from "@/lib/ads/service";
import { clientKey, rateLimit } from "@/lib/rate-limit";

/**
 * GET /api/ads/serve?placement=rail-left&slot=0&page=…&session=…
 *
 * Returns the creative for one placement or `{ creative: null }` when no paid
 * inventory is eligible (the slot then shows the Orindle house creative).
 * Never cached: selection is per request and writes a served impression.
 */
const query = z.object({
  placement: z.enum(["rail-left", "rail-right", "inline-article"]),
  slot: z.coerce.number().int().min(0).max(9).default(0),
  page: z.string().min(8).max(64),
  session: z.string().min(8).max(64),
});

export async function GET(request: NextRequest) {
  const parsed = query.safeParse({
    placement: request.nextUrl.searchParams.get("placement"),
    slot: request.nextUrl.searchParams.get("slot") ?? "0",
    page: request.nextUrl.searchParams.get("page") ?? "",
    session: request.nextUrl.searchParams.get("session") ?? "",
  });

  if (!parsed.success) {
    return NextResponse.json(
      { error: "invalid_request" },
      { status: 400, headers: { "cache-control": "no-store" } },
    );
  }

  const limit = rateLimit(`ad-serve:${clientKey(request)}`, 600, 60_000);
  if (!limit.ok) {
    return NextResponse.json(
      { error: "rate_limited" },
      { status: 429, headers: { "cache-control": "no-store" } },
    );
  }

  try {
    const response = await serveAd({
      placement: parsed.data.placement,
      index: parsed.data.slot,
      pageKey: parsed.data.page,
      sessionKey: parsed.data.session,
    });
    return NextResponse.json(response ?? { creative: null }, {
      headers: { "cache-control": "no-store" },
    });
  } catch {
    return NextResponse.json({ creative: null }, {
      headers: { "cache-control": "no-store" },
    });
  }
}
