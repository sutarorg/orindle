import { redirect } from "next/navigation";
import AdvertiserProfile from "@/components/advertiser/sections/Profile";
import { getSessionUser } from "@/lib/server/auth";

export const instant = false;

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string }>;
}) {
  const user = await getSessionUser();
  if (!user) redirect("/login?next=%2Fadvertiser%2Fprofile");
  const { saved } = await searchParams;
  return <AdvertiserProfile userId={user.id} saved={saved} />;
}
