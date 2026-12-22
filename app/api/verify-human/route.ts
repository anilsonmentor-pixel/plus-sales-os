import { NextResponse } from "next/server";
import { verifyTurnstile } from "@/lib/turnstile";

export async function POST(request: Request) {
  let payload: { token?: string; action?: string };
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ success: false }, { status: 400 });
  }

  if (payload.action !== "login" || typeof payload.token !== "string") {
    return NextResponse.json({ success: false }, { status: 400 });
  }

  if (!process.env.TURNSTILE_SECRET_KEY) {
    return NextResponse.json({ success: false, error: "verification_not_configured" }, { status: 503 });
  }

  const success = await verifyTurnstile(payload.token, "login");
  return NextResponse.json(
    { success },
    {
      status: success ? 200 : 403,
      headers: { "Cache-Control": "no-store" },
    },
  );
}
