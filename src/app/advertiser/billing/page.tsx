import { redirect } from "next/navigation";
import AdvertiserBilling from "@/components/advertiser/sections/Billing";
import { getSessionUser } from "@/lib/server/auth";

export const instant = false;

export default async function Page() {
  const user = await getSessionUser();
  if (!user) redirect("/login?next=%2Fadvertiser%2Fbilling");
  return <AdvertiserBilling userId={user.id} />;
}
