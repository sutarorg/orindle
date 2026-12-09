import OverviewSection from "@/components/admin/sections/Overview";

// Session-dependent route: opt out of instant-navigation validation and render
// on the server for the signed-in user (Next.js 16 Cache Components).
export const instant = false;


export default function Page() {
  return <OverviewSection />;
}
