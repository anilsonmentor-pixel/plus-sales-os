import { apiError, apiSuccess, readJson, requireApiWorkspace } from "@/lib/api/auth";

type RouteContext = { params: Promise<{ id: string }> };
const statuses = ["open","in_progress","done","cancelled"];

export async function PATCH(request: Request, { params }: RouteContext) {
  const context = await requireApiWorkspace(request);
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
  if ("description" in body) {
    if (body.description !== null && (typeof body.description !== "string" || body.description.length > 500)) return apiError("VALIDATION_ERROR", "Descrição inválida.");
    updates.description = typeof body.description === "string" ? body.description.trim() : null;
  }
  if ("due_at" in body) {
    if (body.due_at !== null && (typeof body.due_at !== "string" || Number.isNaN(Date.parse(body.due_at)))) return apiError("VALIDATION_ERROR", "Prazo inválido.");
    updates.due_at = typeof body.due_at === "string" ? new Date(body.due_at).toISOString() : null;
  }
  if (!Object.keys(updates).length) return apiError("EMPTY_UPDATE", "Indique campos válidos para actualizar.");
  const { data, error } = await context.supabase.from("tasks").update(updates).eq("id", id).eq("organization_id", context.organizationId)
    .select("id,title,description,due_at,status,assigned_to,created_at").maybeSingle();
  if (error) return apiError("TASK_UPDATE_FAILED", "Não foi possível actualizar a tarefa.", 400);
  if (!data) return apiError("NOT_FOUND", "Tarefa não encontrada.", 404);
  return apiSuccess(data);
}
