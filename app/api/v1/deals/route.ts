import { apiError, apiSuccess, pagination, readJson, requireApiWorkspace } from "@/lib/api/auth";

const stages = ["new","qualified","proposal","negotiation","won","lost"];
const currencies = ["AOA","USD","EUR"];

export async function GET(request: Request) {
  const context = await requireApiWorkspace(request);
  if (!context.ok) return context.response;
  const { page, limit, from, to } = pagination(request);
  const { data, error, count } = await context.supabase.from("deals")
    .select("id,title,amount,currency,stage,contact_id,expected_close_date,owner_id,created_at,updated_at", { count: "exact" })
    .eq("organization_id", context.organizationId).order("created_at", { ascending: false }).range(from, to);
  if (error) return apiError("DEALS_READ_FAILED", "Não foi possível carregar as oportunidades.", 500);
  return apiSuccess(data ?? [], { page, limit, total: count ?? 0, totalPages: Math.ceil((count ?? 0) / limit) });
}

export async function POST(request: Request) {
  const context = await requireApiWorkspace(request);
  if (!context.ok) return context.response;
  const body = await readJson(request);
  if (!body) return apiError("INVALID_JSON", "O corpo deve ser um objecto JSON.");
  const title = typeof body.title === "string" ? body.title.trim() : "";
  const amount = Number(body.amount);
  const currency = typeof body.currency === "string" ? body.currency : "AOA";
  const stage = typeof body.stage === "string" ? body.stage : "new";
  const contactId = typeof body.contact_id === "string" ? body.contact_id : "";
  const closeDate = typeof body.expected_close_date === "string" ? body.expected_close_date : null;
  if (title.length < 2 || title.length > 160 || !Number.isFinite(amount) || amount < 0 || !currencies.includes(currency) || !stages.includes(stage) || (closeDate && !/^\d{4}-\d{2}-\d{2}$/.test(closeDate))) return apiError("VALIDATION_ERROR", "Verifique título, valor, moeda, etapa e data.");
  if (contactId) {
    const { data: contact } = await context.supabase.from("contacts").select("id").eq("id", contactId).eq("organization_id", context.organizationId).maybeSingle();
    if (!contact) return apiError("INVALID_CONTACT", "O contacto não pertence à organização.", 422);
  }
  const { data, error } = await context.supabase.from("deals").insert({
    organization_id: context.organizationId, title, amount, currency, stage,
    contact_id: contactId || null, expected_close_date: closeDate, owner_id: context.user.id
  }).select("id,title,amount,currency,stage,contact_id,expected_close_date,owner_id,created_at").single();
  if (error) return apiError("DEAL_CREATE_FAILED", "Não foi possível criar a oportunidade.", 400);
  return apiSuccess(data);
}
