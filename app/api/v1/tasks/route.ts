import { apiError, apiSuccess, pagination, readJson, requireApiWorkspace } from "@/lib/api/auth";

export async function GET(request: Request) {
  const context = await requireApiWorkspace(request);
  if (!context.ok) return context.response;
  const { page, limit, from, to } = pagination(request);
  const { data, error, count } = await context.supabase.from("tasks")
    .select("id,title,description,due_at,status,assigned_to,created_by,created_at", { count: "exact" })
    .eq("organization_id", context.organizationId).order("created_at", { ascending: false }).range(from, to);
  if (error) return apiError("TASKS_READ_FAILED", "Não foi possível carregar as tarefas.", 500);
  return apiSuccess(data ?? [], { page, limit, total: count ?? 0, totalPages: Math.ceil((count ?? 0) / limit) });
}

export async function POST(request: Request) {
  const context = await requireApiWorkspace(request);
  if (!context.ok) return context.response;
  const body = await readJson(request);
  if (!body) return apiError("INVALID_JSON", "O corpo deve ser um objecto JSON.");
  const title = typeof body.title === "string" ? body.title.trim() : "";
  const description = typeof body.description === "string" ? body.description.trim() : "";
  const dueAt = typeof body.due_at === "string" ? body.due_at : null;
  if (title.length < 2 || title.length > 160 || description.length > 500 || (dueAt && Number.isNaN(Date.parse(dueAt)))) return apiError("VALIDATION_ERROR", "Verifique título, descrição e prazo.");
  const { data, error } = await context.supabase.from("tasks").insert({
    organization_id: context.organizationId, title, description: description || null,
    due_at: dueAt ? new Date(dueAt).toISOString() : null,
    assigned_to: context.user.id, created_by: context.user.id
  }).select("id,title,description,due_at,status,assigned_to,created_at").single();
  if (error) return apiError("TASK_CREATE_FAILED", "Não foi possível criar a tarefa.", 400);
  return apiSuccess(data);
}
