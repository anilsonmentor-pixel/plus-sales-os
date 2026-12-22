import { NextResponse } from "next/server";
import { createHash } from "node:crypto";
import { createAdminClient } from "@/lib/supabase/admin";

export const runtime = "nodejs";

function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}
function jsonError(message: string, status: number) {
  return NextResponse.json({ error: message }, { status });
}

export async function POST(request: Request) {
  const authorization = request.headers.get("authorization") ?? "";
  const match = authorization.match(/^Bearer\s+(pv_live_[A-Za-z0-9_-]{30,})$/);
  if (!match) return jsonError("A valid API bearer token is required.", 401);

  const admin = createAdminClient();
  if (!admin) return jsonError("API service is not configured.", 503);

  const { data: apiKey, error: keyError } = await admin
    .from("integration_api_keys")
    .select("id,organization_id,scopes,expires_at,revoked_at,request_count")
    .eq("key_hash", hashToken(match[1]))
    .maybeSingle();

  if (keyError || !apiKey || apiKey.revoked_at || (apiKey.expires_at && new Date(apiKey.expires_at).getTime() <= Date.now())) {
    return jsonError("API token is invalid, expired, or revoked.", 401);
  }
  if (!apiKey.scopes?.includes("inquiries:write")) return jsonError("Token does not have inquiries:write permission.", 403);

  const since = new Date(Date.now() - 60_000).toISOString();
  const { count, error: rateError } = await admin
    .from("integration_api_logs")
    .select("id", { count: "exact", head: true })
    .eq("api_key_id", apiKey.id)
    .gte("created_at", since);

  if (rateError) return jsonError("Could not validate API rate limit.", 503);
  if ((count ?? 0) >= 60) {
    await admin.from("integration_api_logs").insert({ api_key_id: apiKey.id, organization_id: apiKey.organization_id, method: "POST", path: "/api/v1/inquiries", status_code: 429 });
    return NextResponse.json({ error: "Rate limit exceeded. Maximum 60 requests per minute." }, { status: 429, headers: { "Retry-After": "60" } });
  }

  const rawBody = await request.text();
  if (new TextEncoder().encode(rawBody).byteLength > 20_000) return jsonError("Request body is too large.", 413);

  let body: { full_name?: string; email?: string; phone?: string; service?: string; message?: string };
  try { body = JSON.parse(rawBody); } catch { return jsonError("Invalid JSON body.", 400); }

  const fullName = String(body.full_name ?? "").trim();
  const email = String(body.email ?? "").trim().toLowerCase();
  const phone = String(body.phone ?? "").trim();
  const service = String(body.service ?? "").trim();
  const message = String(body.message ?? "").trim();

  if (fullName.length < 2 || fullName.length > 120 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254 ||
      phone.length > 40 || service.length < 2 || service.length > 100 ||
      message.length < 10 || message.length > 2000) {
    await admin.from("integration_api_logs").insert({ api_key_id: apiKey.id, organization_id: apiKey.organization_id, method: "POST", path: "/api/v1/inquiries", status_code: 400 });
    return jsonError("Check full_name, email, phone, service, and message fields.", 400);
  }

  const { data: inquiry, error } = await admin
    .from("public_inquiries")
    .insert({ organization_id: apiKey.organization_id, full_name: fullName, email, phone: phone || null, service, message })
    .select("id,full_name,service,status,created_at")
    .single();

  const status = error || !inquiry ? 500 : 201;
  await Promise.all([
    admin.from("integration_api_logs").insert({ api_key_id: apiKey.id, organization_id: apiKey.organization_id, method: "POST", path: "/api/v1/inquiries", status_code: status }),
    admin.from("integration_api_keys").update({ last_used_at: new Date().toISOString(), request_count: Number(apiKey.request_count ?? 0) + 1 }).eq("id", apiKey.id),
  ]);

  if (error || !inquiry) return jsonError("Could not create inquiry.", 500);
  return NextResponse.json({ data: inquiry }, { status: 201 });
}
