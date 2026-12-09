import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { recordAdEvent } from "@/lib/ads/service";
import { clientKey, rateLimit } from "@/lib/rate-limit";

/**
 * POST /api/ads/event — viewable / skip beacons.
 *
 * Body: { type: "viewable" | "skip", impressionId: uuid }
 * Accepted as JSON or as a sendBeacon blob. Idempotent server-side, so retries
 * and duplicate beacons cannot inflate the ledger.
 */
const body = z.object({
  type: z.enum(["viewable", "skip"]),
  impressionId: z.uuid(),
});

export async function POST(request: NextRequest) {
  const limit = rateLimit(`ad-event:${clientKey(request)}`, 240, 60_000);
  if (!limit.ok) {
    return NextResponse.json({ ok: false }, { status: 429 });
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  const parsed = body.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  await recordAdEvent(parsed.data.impressionId, parsed.data.type);
  // Recorded state is intentionally not echoed back: the ledger is private.
  return NextResponse.json({ ok: true }, { headers: { "cache-control": "no-store" } });
}
