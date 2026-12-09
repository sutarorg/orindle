import SettingsSection from "@/components/admin/sections/Settings";

// Session-dependent route: render on the server for the verified administrator.
export const instant = false;

export default function Page() {
  return <SettingsSection />;
}
