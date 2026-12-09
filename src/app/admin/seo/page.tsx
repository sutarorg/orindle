import SeoSection from "@/components/admin/sections/Seo";

// Session-dependent route: render on the server for the verified administrator.
export const instant = false;

export default function Page() {
  return <SeoSection />;
}
