import { NextResponse } from "next/server";
import { getDeveloperAdminContext } from "@/lib/developer-auth";

export const runtime = "nodejs";

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const context = await getDeveloperAdminContext();
  if ("error" in context) {
    const status = context.error === "unauthorized" ? 401 : context.error === "forbidden" ? 403 : context.error === "configuration" ? 503 : 404;
    return NextResponse.json({ error: context.error }, { status });
  }

  const { id } = await params;
  const { data, error } = await context.admin
    .from("integration_api_keys")
    .update({ revoked_at: new Date().toISOString() })
    .eq("id", id)
    .eq("organization_id", context.organizationId)
    .is("revoked_at", null)
    .select("id")
    .maybeSingle();

  if (error) return NextResponse.json({ error: "Could not revoke API key." }, { status: 500 });
  if (!data) return NextResponse.json({ error: "API key not found or already revoked." }, { status: 404 });
  return NextResponse.json({ revoked: true });
}
