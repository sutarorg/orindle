import { redirect } from "next/navigation";
import AdvertiserPerformance from "@/components/advertiser/sections/Performance";
import { getSessionUser } from "@/lib/server/auth";

export const instant = false;

export default async function Page() {
  const user = await getSessionUser();
  if (!user) redirect("/login?next=%2Fadvertiser%2Freports");
  return <AdvertiserPerformance userId={user.id} />;
}
