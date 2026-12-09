import { isFixtureMode } from "@/lib/repository";

/**
 * Rendered only when ORINDLE_ENABLE_TEST_FIXTURES=1 (test/QA environments).
 * Guarantees fixture content can never be mistaken for production content.
 */
export default function FixtureBanner() {
  if (!isFixtureMode()) return null;
  return (
    <div
      role="status"
      className="bg-warning-soft px-4 py-2 text-center text-[12px] font-semibold text-warning md:px-6"
    >
      Test fixtures enabled — content below is sample data for QA only, never
      production content.
    </div>
  );
}
