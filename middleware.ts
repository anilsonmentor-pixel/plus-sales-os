import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const isLogin = pathname.startsWith("/login");
  const isForgotPassword = pathname.startsWith("/forgot-password");
  const isAuthRoute = pathname.startsWith("/auth/");
  const isClientWaiting = pathname === "/cliente/aguarda";
  const isPlansPage = pathname.startsWith("/planos");
  const isOnboarding = pathname.startsWith("/onboarding");
  const isIntake = pathname === "/onboarding/intake";
  const isClientArea = pathname.startsWith("/cliente");
  const isAdminRoute = pathname === "/admin" || pathname.startsWith("/admin/");
  const isPublicPage = ["/sobre", "/plataforma", "/integracoes", "/servicos", "/seguranca", "/faq"].includes(pathname);

  const isApiRoute = pathname === "/api/v1" || pathname.startsWith("/api/v1/");
  const isOpenApiDocument = pathname === "/openapi.json";
  if (pathname === "/" || isLogin || isPublicPage || isAuthRoute || isForgotPassword || isApiRoute || isOpenApiDocument) return NextResponse.next({ request });
  let response = NextResponse.next({ request });
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!supabaseUrl || !supabaseKey) {
    if (isLogin) return response;
    return NextResponse.redirect(new URL("/login?error=configuration", request.url));
  }
  const redirectWithSession = (url: URL) => {
    const redirect = NextResponse.redirect(url);
    response.cookies.getAll().forEach(cookie => redirect.cookies.set(cookie));
    return redirect;
  };
  const supabase = createServerClient(supabaseUrl, supabaseKey, {
    cookies: {
      getAll() { return request.cookies.getAll(); },
      setAll(cookiesToSet: Array<{ name: string; value: string; options?: Parameters<typeof response.cookies.set>[2] }>) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });
  const { data, error } = await supabase.auth.getClaims();
  const claims = data?.claims as { sub?: string; user_metadata?: Record<string, unknown> } | undefined;
  if ((!claims?.sub || error) && !isLogin) {
    const url = new URL("/login", request.url);
    url.searchParams.set("next", pathname + request.nextUrl.search);
    return redirectWithSession(url);
  }
  if (!claims?.sub) return response;

  if (isAdminRoute || isLogin) {
    const { data: isPlatformAdmin, error: adminError } = await supabase.rpc("is_platform_admin");
    if (!adminError && isPlatformAdmin === true) {
      if (isLogin) return redirectWithSession(new URL("/admin", request.url));
      return response;
    }
    if (isAdminRoute) return redirectWithSession(new URL("/", request.url));
  }

  const intakeComplete = claims.user_metadata?.sellmore_intake_completed === true;
  if (!intakeComplete && !isIntake) return redirectWithSession(new URL("/onboarding/intake", request.url));
  if (intakeComplete && isIntake) return redirectWithSession(new URL("/auth/route", request.url));

  const { data: membership, error: membershipError } = await supabase.from("organization_members")
    .select("organization_id,role").eq("user_id", claims.sub).limit(1).maybeSingle();
  if (membershipError) return redirectWithSession(new URL("/login?error=permissions", request.url));
  if (membership) {
    // An authenticated member who has not completed setup must be allowed to remain on the intake page.
    if (!intakeComplete && isIntake) return response;
    if (isLogin || isClientArea || (isOnboarding && intakeComplete)) return redirectWithSession(new URL("/dashboard", request.url));
    if (isClientWaiting) return redirectWithSession(new URL("/dashboard", request.url));
    // The plans page must remain reachable when a workspace has no active subscription.
    if (isPlansPage) return response;
    const { data: subscription, error: subscriptionError } = await supabase.from("organization_subscriptions")
      .select("plan_key,status,trial_ends_at,current_period_end").eq("organization_id", membership.organization_id).maybeSingle();
    if (subscriptionError || !subscription) return redirectWithSession(new URL("/planos", request.url));
    const now = Date.now();
    const trialValid = subscription.plan_key === "free_trial" && subscription.status === "trialing" &&
      !!subscription.trial_ends_at && new Date(subscription.trial_ends_at).getTime() > now;
    const paidValid = subscription.status === "active" &&
      (!subscription.current_period_end || new Date(subscription.current_period_end).getTime() > now);
    if (!trialValid && !paidValid) return redirectWithSession(new URL("/planos?expired=1", request.url));
    return response;
  }
  const { data: clientAccess, error: clientError } = await supabase.rpc("has_client_portal_access");
  if (clientError) return redirectWithSession(new URL("/login?error=permissions", request.url));
  if (isLogin) return redirectWithSession(new URL(clientAccess ? "/cliente" : "/onboarding", request.url));
  if (isClientWaiting || isOnboarding || isIntake) return response;
  if (isClientArea && clientAccess) return response;
  return redirectWithSession(new URL(clientAccess ? "/cliente" : "/onboarding", request.url));
}
export const config = { matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"] };
