import { apiError, apiSuccess, readJson, requireApiWorkspace } from "@/lib/api/auth";

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: RouteContext) {
  const context = await requireApiWorkspace(request);
  if (!context.ok) return context.response;
  const { id } = await params;
  const body = await readJson(request);
  if (!body) return apiError("INVALID_JSON", "O corpo deve ser um objecto JSON.");
  const allowed = ["first_name", "last_name", "email", "phone", "company", "source", "status", "notes"] as const;
  const updates: Record<string, string | null> = {};
  for (const key of allowed) {
    if (key in body) {
      const value = body[key];
      if (value !== null && typeof value !== "string") return apiError("VALIDATION_ERROR", `O campo ${key} deve ser texto.`);
      updates[key] = typeof value === "string" ? value.trim() : null;
    }
  }
  if (!Object.keys(updates).length) return apiError("EMPTY_UPDATE", "Indique pelo menos um campo para actualizar.");
  if (updates.first_name !== undefined && (!updates.first_name || updates.first_name.length < 2 || updates.first_name.length > 80)) return apiError("VALIDATION_ERROR", "Nome inválido.");
  if (updates.status !== undefined && updates.status !== null && !["lead","prospect","customer","inactive"].includes(updates.status)) return apiError("VALIDATION_ERROR", "Estado inválido.");
  const { data, error } = await context.supabase.from("contacts").update(updates)
    .eq("id", id).eq("organization_id", context.organizationId)
    .select("id,first_name,last_name,email,phone,company,source,status,notes,updated_at").maybeSingle();
  if (error) return apiError("CONTACT_UPDATE_FAILED", "Não foi possível actualizar o contacto.", 400);
  if (!data) return apiError("NOT_FOUND", "Contacto não encontrado.", 404);
  return apiSuccess(data);
}

export async function DELETE(request: Request, { params }: RouteContext) {
  const context = await requireApiWorkspace(request);
  if (!context.ok) return context.response;
  const { id } = await params;
  const { data, error } = await context.supabase.from("contacts").delete()
    .eq("id", id).eq("organization_id", context.organizationId).select("id").maybeSingle();
  if (error) return apiError("CONTACT_DELETE_FAILED", "Não foi possível eliminar o contacto.", 400);
  if (!data) return apiError("NOT_FOUND", "Contacto não encontrado.", 404);
  return apiSuccess({ id: data.id, deleted: true });
}
