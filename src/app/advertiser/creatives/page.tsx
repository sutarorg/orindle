import { redirect } from "next/navigation";
import AdvertiserCreatives from "@/components/advertiser/sections/Creatives";
import { getSessionUser } from "@/lib/server/auth";

export const instant = false;

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string }>;
}) {
  const user = await getSessionUser();
  if (!user) redirect("/login?next=%2Fadvertiser%2Fcreatives");
  const { saved } = await searchParams;
  return <AdvertiserCreatives userId={user.id} saved={saved} />;
}
