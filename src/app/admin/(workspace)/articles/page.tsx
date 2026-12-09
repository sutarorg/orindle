import ArticlesSection from "@/components/admin/sections/Articles";

// Session-dependent route: render on the server for the verified administrator.
export const instant = false;

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string; page?: string }>;
}) {
  return <ArticlesSection searchParams={await searchParams} />;
}
