import { apiError, apiSuccess, pagination, readJson, requireApiWorkspace } from "@/lib/api/auth";

export async function GET(request: Request) {
  const context = await requireApiWorkspace(request);
  if (!context.ok) return context.response;
  const { page, limit, from, to } = pagination(request);
  const { data, error, count } = await context.supabase.from("projects")
    .select("id,title,service,status,contact_id,deal_id,proposal_id,start_date,due_date,notes,owner_id,created_at,updated_at", { count: "exact" })
    .eq("organization_id", context.organizationId).order("created_at", { ascending: false }).range(from, to);
  if (error) return apiError("PROJECTS_READ_FAILED", "Não foi possível carregar os projectos.", 500);
  return apiSuccess(data ?? [], { page, limit, total: count ?? 0, totalPages: Math.ceil((count ?? 0) / limit) });
}

export async function POST(request: Request) {
  const context = await requireApiWorkspace(request, ["owner","admin","manager"]);
  if (!context.ok) return context.response;
  const body = await readJson(request);
  if (!body) return apiError("INVALID_JSON", "O corpo deve ser um objecto JSON.");
  const title = typeof body.title === "string" ? body.title.trim() : "";
  const service = typeof body.service === "string" ? body.service.trim() : "";
  const notes = typeof body.notes === "string" ? body.notes.trim() : "";
  const startDate = typeof body.start_date === "string" ? body.start_date : null;
  const dueDate = typeof body.due_date === "string" ? body.due_date : null;
  const contactId = typeof body.contact_id === "string" ? body.contact_id : "";
  const dealId = typeof body.deal_id === "string" ? body.deal_id : "";
  const dateOk = (v: string | null) => !v || /^\d{4}-\d{2}-\d{2}$/.test(v);
  if (title.length < 2 || title.length > 160 || service.length < 2 || service.length > 120 || notes.length > 3000 || !dateOk(startDate) || !dateOk(dueDate) || (startDate && dueDate && dueDate < startDate)) return apiError("VALIDATION_ERROR", "Verifique os dados do projecto.");
  if (contactId) {
    const { data } = await context.supabase.from("contacts").select("id").eq("id", contactId).eq("organization_id", context.organizationId).maybeSingle();
    if (!data) return apiError("INVALID_CONTACT", "O contacto não pertence à organização.", 422);
  }
  if (dealId) {
    const { data } = await context.supabase.from("deals").select("id").eq("id", dealId).eq("organization_id", context.organizationId).maybeSingle();
    if (!data) return apiError("INVALID_DEAL", "A oportunidade não pertence à organização.", 422);
  }
  const { data, error } = await context.supabase.from("projects").insert({
    organization_id: context.organizationId, title, service, notes: notes || null,
    start_date: startDate, due_date: dueDate, contact_id: contactId || null, deal_id: dealId || null,
    owner_id: context.user.id
  }).select("id,title,service,status,contact_id,deal_id,start_date,due_date,created_at").single();
  if (error) return apiError("PROJECT_CREATE_FAILED", "Não foi possível criar o projecto.", 400);
  return apiSuccess(data);
}
