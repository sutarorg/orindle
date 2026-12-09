import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { resolveSupabaseConfig } from "@/lib/server/env";

/** Sign out: clears the Supabase session cookies and returns to the homepage. */
export async function POST(request: NextRequest) {
  const { url, anonKey: key } = resolveSupabaseConfig();
  if (url && key) {
    const jar = await cookies();
    const supabase = createServerClient(url, key, {
      cookies: {
        getAll: () => jar.getAll(),
        setAll: (values) => {
          for (const { name, value, options } of values) jar.set(name, value, options);
        },
      },
    });
    await supabase.auth.signOut();
  }
  return NextResponse.redirect(new URL("/", request.url), { status: 303 });
}
