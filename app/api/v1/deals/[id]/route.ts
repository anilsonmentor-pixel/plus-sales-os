import { apiError, apiSuccess, readJson, requireApiWorkspace } from "@/lib/api/auth";

type RouteContext = { params: Promise<{ id: string }> };
const stages = ["new","qualified","proposal","negotiation","won","lost"];

export async function PATCH(request: Request, { params }: RouteContext) {
  const context = await requireApiWorkspace(request);
  if (!context.ok) return context.response;
  const { id } = await params;
  const body = await readJson(request);
  if (!body) return apiError("INVALID_JSON", "O corpo deve ser um objecto JSON.");
  const updates: Record<string, string | number | null> = {};
  if ("title" in body) {
    if (typeof body.title !== "string" || body.title.trim().length < 2 || body.title.trim().length > 160) return apiError("VALIDATION_ERROR", "Título inválido.");
    updates.title = body.title.trim();
  }
  if ("amount" in body) {
    const amount = Number(body.amount);
    if (!Number.isFinite(amount) || amount < 0) return apiError("VALIDATION_ERROR", "Valor inválido.");
    updates.amount = amount;
  }
  if ("currency" in body) {
    if (typeof body.currency !== "string" || !["AOA","USD","EUR"].includes(body.currency)) return apiError("VALIDATION_ERROR", "Moeda inválida.");
    updates.currency = body.currency;
  }
  if ("stage" in body) {
    if (typeof body.stage !== "string" || !stages.includes(body.stage)) return apiError("VALIDATION_ERROR", "Etapa inválida.");
    updates.stage = body.stage;
  }
  if ("expected_close_date" in body) {
    if (body.expected_close_date !== null && (typeof body.expected_close_date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(body.expected_close_date))) return apiError("VALIDATION_ERROR", "Data inválida.");
    updates.expected_close_date = body.expected_close_date as string | null;
  }
  if (!Object.keys(updates).length) return apiError("EMPTY_UPDATE", "Indique campos válidos para actualizar.");
  updates.updated_at = new Date().toISOString();
  const { data, error } = await context.supabase.from("deals").update(updates).eq("id", id).eq("organization_id", context.organizationId)
    .select("id,title,amount,currency,stage,contact_id,expected_close_date,updated_at").maybeSingle();
  if (error) return apiError("DEAL_UPDATE_FAILED", "Não foi possível actualizar a oportunidade.", 400);
  if (!data) return apiError("NOT_FOUND", "Oportunidade não encontrada.", 404);
  return apiSuccess(data);
}
