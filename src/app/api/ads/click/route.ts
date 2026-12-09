import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { recordAdEvent } from "@/lib/ads/service";
import { clientKey, rateLimit } from "@/lib/rate-limit";

/**
 * GET /api/ads/click?i=<impressionId>
 *
 * Records the click and redirects to the advertiser's *stored, approved*
 * destination. The browser never supplies a URL, so a tampered link cannot send
 * readers somewhere unapproved.
 */
const query = z.object({ i: z.uuid() });

export async function GET(request: NextRequest) {
  const limit = rateLimit(`ad-click:${clientKey(request)}`, 120, 60_000);
  if (!limit.ok) {
    return NextResponse.json({ error: "rate_limited" }, { status: 429 });
  }

  const parsed = query.safeParse({ i: request.nextUrl.searchParams.get("i") ?? "" });
  if (!parsed.success) {
    return NextResponse.json({ error: "invalid_request" }, { status: 400 });
  }

  const { destinationUrl } = await recordAdEvent(parsed.data.i, "click");
  if (!destinationUrl) {
    return NextResponse.redirect(new URL("/", request.url), 302);
  }

  let target: URL;
  try {
    target = new URL(destinationUrl);
  } catch {
    return NextResponse.redirect(new URL("/", request.url), 302);
  }

  // Only HTTPS destinations on a public host are honoured.
  if (target.protocol !== "https:" || !target.hostname.includes(".")) {
    return NextResponse.redirect(new URL("/", request.url), 302);
  }

  return NextResponse.redirect(target, 302);
}
