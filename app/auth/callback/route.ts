import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const requestedNext = searchParams.get("next");
  const next = requestedNext && requestedNext.startsWith("/") && !requestedNext.startsWith("//") ? requestedNext : "/auth/route";

  if (code) {
    const cookieStore = await cookies();
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!url || !key) return NextResponse.redirect(new URL("/login?error=configuration", origin));

    const pendingCookies: Array<{ name: string; value: string; options?: Parameters<typeof cookieStore.set>[2] }> = [];
    const supabase = createServerClient(url, key, {
      cookies: {
        getAll: () => cookieStore.getAll(),
        setAll: (items: Array<{ name: string; value: string; options?: Parameters<typeof cookieStore.set>[2] }>) => {
          items.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options);
            pendingCookies.push({ name, value, options });
          });
        },
      },
    });

    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      const response = NextResponse.redirect(new URL(next === "/" ? "/auth/route" : next, origin));
      pendingCookies.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      return response;
    }
  }

  const providerError = searchParams.get("error_description") || searchParams.get("error");
  const errorCode = providerError ? "provider" : "auth";
  return NextResponse.redirect(new URL(`/login?error=${errorCode}`, origin));
}
