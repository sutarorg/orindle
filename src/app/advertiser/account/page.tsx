import { redirect } from "next/navigation";
import AdvertiserAccount from "@/components/advertiser/sections/Account";
import { getSessionUser } from "@/lib/server/auth";

export const instant = false;

export default async function Page() {
  const user = await getSessionUser();
  if (!user) redirect("/login?next=%2Fadvertiser%2Faccount");
  return <AdvertiserAccount email={user.email} />;
}
