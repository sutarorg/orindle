"use client";

import { useEffect, useRef } from "react";

/**
 * Viewability beacon: posts one `/api/ads/event` per served impression once at
 * least half of the slot has been continuously visible for one second (the same
 * definition the advertiser reports use). The server treats the event as
 * idempotent and only counts viewable ≠ served.
 */
export default function AdImpressionTracker({
  impressionId,
}: {
  impressionId: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const sent = useRef(false);

  useEffect(() => {
    const node = ref.current?.parentElement;
    if (!node || typeof IntersectionObserver === "undefined") return;
    let visibleSince = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const fire = () => {
      if (sent.current) return;
      sent.current = true;
      const body = JSON.stringify({ type: "viewable", impressionId });
      try {
        if (navigator.sendBeacon) {
          navigator.sendBeacon(
            "/api/ads/event",
            new Blob([body], { type: "application/json" }),
          );
        } else {
          void fetch("/api/ads/event", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body,
            keepalive: true,
          });
        }
      } catch {
        /* viewability is best-effort; never break the page */
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.intersectionRatio >= 0.5) {
            if (!visibleSince) visibleSince = Date.now();
            const remaining =
              1000 - (Date.now() - visibleSince);
            if (remaining <= 0) fire();
            else if (!timer) {
              timer = setTimeout(fire, remaining);
            }
          } else {
            visibleSince = 0;
            if (timer) {
              clearTimeout(timer);
              timer = undefined;
            }
          }
        }
      },
      { threshold: [0, 0.5, 1] },
    );
    observer.observe(node);
    return () => {
      observer.disconnect();
      if (timer) clearTimeout(timer);
    };
  }, [impressionId]);

  return (
    <span ref={ref} data-ad-tracker={impressionId} aria-hidden="true" className="sr-only" />
  );
}
