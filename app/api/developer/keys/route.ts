import { NextResponse } from "next/server";
import { randomBytes, createHash } from "node:crypto";
import { getDeveloperAdminContext } from "@/lib/developer-auth";

export const runtime = "nodejs";
const allowedScopes = ["inquiries:write"] as const;

export async function GET() {
  const context = await getDeveloperAdminContext();
  if ("error" in context) {
    const status = context.error === "unauthorized" ? 401 : context.error === "forbidden" ? 403 : context.error === "configuration" ? 503 : 404;
    return NextResponse.json({ error: context.error }, { status });
  }

  const { data, error } = await context.admin
    .from("integration_api_keys")
    .select("id,name,key_prefix,scopes,expires_at,revoked_at,last_used_at,request_count,created_at")
    .eq("organization_id", context.organizationId)
    .order("created_at", { ascending: false });

  if (error) return NextResponse.json({ error: "Could not load API keys." }, { status: 500 });
  return NextResponse.json({ keys: data ?? [] });
}

export async function POST(request: Request) {
  const context = await getDeveloperAdminContext();
  if ("error" in context) {
    const status = context.error === "unauthorized" ? 401 : context.error === "forbidden" ? 403 : context.error === "configuration" ? 503 : 404;
    return NextResponse.json({ error: context.error }, { status });
  }

  let body: { name?: string; scopes?: string[]; expiresInDays?: number | null };
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Invalid JSON." }, { status: 400 }); }

  const name = String(body.name ?? "").trim().slice(0, 80);
  const scopes = Array.isArray(body.scopes) ? [...new Set(body.scopes.filter((scope): scope is string => typeof scope === "string" && (allowedScopes as readonly string[]).includes(scope)))] : [];
  const days = body.expiresInDays === null ? null : Number(body.expiresInDays ?? 90);

  if (name.length < 2 || scopes.length === 0 || (days !== null && ![30, 90, 365].includes(days))) {
    return NextResponse.json({ error: "Name, at least one valid permission, and a valid expiry are required." }, { status: 400 });
  }

  const token = `pv_live_${randomBytes(32).toString("base64url")}`;
  const keyHash = createHash("sha256").update(token).digest("hex");
  const expiresAt = days === null ? null : new Date(Date.now() + days * 86400000).toISOString();
  const { data, error } = await context.admin
    .from("integration_api_keys")
    .insert({
      organization_id: context.organizationId,
      name,
      key_prefix: token.slice(0, 15),
      key_hash: keyHash,
      scopes,
      expires_at: expiresAt,
      created_by: context.user.id,
    })
    .select("id,name,key_prefix,scopes,expires_at,created_at")
    .single();

  if (error || !data) return NextResponse.json({ error: "Could not create API key." }, { status: 500 });
  return NextResponse.json({ key: data, token }, { status: 201 });
}
