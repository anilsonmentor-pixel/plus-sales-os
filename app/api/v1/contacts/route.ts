import { NextResponse } from "next/server";
import { apiError, apiSuccess, pagination, readJson, requireApiWorkspace } from "@/lib/api/auth";

export async function GET(request: Request) {
  const context = await requireApiWorkspace(request);
  if (!context.ok) return context.response;
  const { page, limit, from, to } = pagination(request);
  const { data, error, count } = await context.supabase.from("contacts")
    .select("id,first_name,last_name,email,phone,company,source,status,notes,created_at,updated_at", { count: "exact" })
    .eq("organization_id", context.organizationId).order("created_at", { ascending: false }).range(from, to);
  if (error) return apiError("CONTACTS_READ_FAILED", "Não foi possível carregar os contactos.", 500);
  return apiSuccess(data ?? [], { page, limit, total: count ?? 0, totalPages: Math.ceil((count ?? 0) / limit) });
}

export async function POST(request: Request) {
  const context = await requireApiWorkspace(request);
  if (!context.ok) return context.response;
  const body = await readJson(request);
  if (!body) return apiError("INVALID_JSON", "O corpo deve ser um objecto JSON.");
  const firstName = typeof body.first_name === "string" ? body.first_name.trim() : "";
  const lastName = typeof body.last_name === "string" ? body.last_name.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const phone = typeof body.phone === "string" ? body.phone.trim() : "";
  const company = typeof body.company === "string" ? body.company.trim() : "";
  const source = typeof body.source === "string" ? body.source.trim() : "";
  if (firstName.length < 2 || firstName.length > 80 || lastName.length > 80 || email.length > 254 || phone.length > 40 || company.length > 120 || source.length > 80) {
    return apiError("VALIDATION_ERROR", "Verifique os campos do contacto.");
  }
  const { data, error } = await context.supabase.from("contacts").insert({
    organization_id: context.organizationId, first_name: firstName, last_name: lastName || null,
    email: email || null, phone: phone || null, company: company || null, source: source || null, created_by: context.user.id
  }).select("id,first_name,last_name,email,phone,company,source,status,created_at").single();
  if (error) return apiError("CONTACT_CREATE_FAILED", "Não foi possível criar o contacto.", 400);
  return apiSuccess(data);
}
