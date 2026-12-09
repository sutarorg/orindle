"use client";

import { useSyncExternalStore } from "react";

/**
 * Honest offline indicator: appears only when the browser actually reports
 * offline status, and disappears when connectivity returns.
 * Uses useSyncExternalStore so server and client agree before hydration.
 */
function subscribe(onStoreChange: () => void) {
  window.addEventListener("online", onStoreChange);
  window.addEventListener("offline", onStoreChange);
  return () => {
    window.removeEventListener("online", onStoreChange);
    window.removeEventListener("offline", onStoreChange);
  };
}

function getSnapshot() {
  return !navigator.onLine;
}

function getServerSnapshot() {
  return false;
}

export default function OfflineIndicator() {
  const offline = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  if (!offline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-x-0 bottom-0 z-50 border-t border-warning/40 bg-warning-soft px-4 py-3 text-center text-sm font-medium text-warning"
    >
      You&apos;re offline — previously loaded pages may still be readable, but new
      navigation will fail until the connection returns.
    </div>
  );
}
