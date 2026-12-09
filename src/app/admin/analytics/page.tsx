import AnalyticsSection from "@/components/admin/sections/Analytics";

// Session-dependent route: render on the server for the verified administrator.
export const instant = false;

export default function Page() {
  return <AnalyticsSection />;
}
