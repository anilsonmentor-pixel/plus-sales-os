import { apiError, apiSuccess, readJson, requireApiWorkspace } from "@/lib/api/auth";

type RouteContext = { params: Promise<{ id: string }> };
const statuses = ["planning","active","on_hold","completed","cancelled"];

export async function PATCH(request: Request, { params }: RouteContext) {
  const context = await requireApiWorkspace(request, ["owner","admin","manager"]);
  if (!context.ok) return context.response;
  const { id } = await params;
  const body = await readJson(request);
  if (!body) return apiError("INVALID_JSON", "O corpo deve ser um objecto JSON.");
  const updates: Record<string, string | null> = {};
  if ("status" in body) {
    if (typeof body.status !== "string" || !statuses.includes(body.status)) return apiError("VALIDATION_ERROR", "Estado inválido.");
    updates.status = body.status;
  }
  if ("title" in body) {
    if (typeof body.title !== "string" || body.title.trim().length < 2 || body.title.trim().length > 160) return apiError("VALIDATION_ERROR", "Título inválido.");
    updates.title = body.title.trim();
  }
  if ("service" in body) {
    if (typeof body.service !== "string" || body.service.trim().length < 2 || body.service.trim().length > 120) return apiError("VALIDATION_ERROR", "Serviço inválido.");
    updates.service = body.service.trim();
  }
  if ("notes" in body) {
    if (body.notes !== null && (typeof body.notes !== "string" || body.notes.length > 3000)) return apiError("VALIDATION_ERROR", "Notas inválidas.");
    updates.notes = typeof body.notes === "string" ? body.notes.trim() : null;
  }
  if (!Object.keys(updates).length) return apiError("EMPTY_UPDATE", "Indique campos válidos para actualizar.");
  updates.updated_at = new Date().toISOString();
  const { data, error } = await context.supabase.from("projects").update(updates).eq("id", id).eq("organization_id", context.organizationId)
    .select("id,title,service,status,notes,updated_at").maybeSingle();
  if (error) return apiError("PROJECT_UPDATE_FAILED", "Não foi possível actualizar o projecto.", 400);
  if (!data) return apiError("NOT_FOUND", "Projecto não encontrado.", 404);
  return apiSuccess(data);
}
