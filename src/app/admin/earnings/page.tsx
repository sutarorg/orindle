import EarningsSection from "@/components/admin/sections/Earnings";

// Session-dependent route: render on the server for the verified administrator.
export const instant = false;

export default function Page() {
  return <EarningsSection />;
}
