import { requireApiWorkspace, apiSuccess } from "@/lib/api/auth";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const context = await requireApiWorkspace(request);
  if (!context.ok) return context.response;
  const { data: organization, error } = await context.supabase
    .from("organizations").select("id,name,slug").eq("id", context.organizationId).single();
  if (error) return NextResponse.json({ error: { code: "ORGANIZATION_READ_FAILED", message: "Não foi possível carregar a organização." } }, { status: 500 });
  return apiSuccess({ user: { id: context.user.id, email: context.user.email ?? null }, organization, role: context.role });
}
