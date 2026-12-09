import AdvertisingSection from "@/components/admin/sections/Advertising";

// Session-dependent route: render on the server for the verified administrator.
export const instant = false;

export default function Page() {
  return <AdvertisingSection />;
}
