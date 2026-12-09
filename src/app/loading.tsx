/** Shell-level loading state for dynamic routes (real waits only — no fake delays). */
export default function Loading() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading page"
      className="px-4 py-6 md:px-6 md:py-8"
    >
      <div className="space-y-4">
        <div className="skeleton h-4 w-32" />
        <div className="skeleton h-9 w-3/4 max-w-[560px]" />
        <div className="skeleton h-4 w-2/3 max-w-[480px]" />
        <div className="skeleton mt-6 aspect-video w-full rounded-card" />
        <div className="space-y-3 pt-4">
          <div className="skeleton h-4 w-full" />
          <div className="skeleton h-4 w-[92%]" />
          <div className="skeleton h-4 w-[96%]" />
          <div className="skeleton h-4 w-[88%]" />
        </div>
      </div>
    </div>
  );
}
