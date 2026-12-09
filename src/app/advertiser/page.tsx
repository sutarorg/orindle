import { redirect } from "next/navigation";
import AdvertiserOverview from "@/components/advertiser/sections/Overview";
import { getSessionUser } from "@/lib/server/auth";

export const instant = false;

export default async function Page() {
  const user = await getSessionUser();
  if (!user) redirect("/login?next=%2Fadvertiser");
  return <AdvertiserOverview userId={user.id} />;
}
