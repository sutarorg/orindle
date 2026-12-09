import StudioSection from "@/components/admin/sections/Studio";

// Session-dependent route: render on the server for the verified administrator.
export const instant = false;

export default function Page() {
  return <StudioSection />;
}
