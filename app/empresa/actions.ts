"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

async function getManagerContext() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { data: membership, error } = await supabase
    .from("organization_members")
    .select("organization_id,role")
    .eq("user_id", user.id)
    .limit(1)
    .maybeSingle();
  if (error || !membership) redirect("/onboarding");
  const { data: allowed } = await supabase.rpc("is_org_manager", { target_org: membership.organization_id });
  if (allowed !== true) redirect("/empresa?error=permission");
  return { supabase, user, organizationId: membership.organization_id };
}

const value = (form: FormData, key: string) => String(form.get(key) ?? "").trim();

export async function createCompanyRecord(form: FormData) {
  const kind = value(form, "kind");
  const { supabase, user, organizationId } = await getManagerContext();
  let error: { message?: string } | null = null;

  if (kind === "employee") {
    const full_name = value(form, "full_name");
    const email = value(form, "email").toLowerCase() || null;
    const department_id = value(form, "department_id") || null;
    const job_title = value(form, "job_title") || null;
    if (full_name.length < 2 || full_name.length > 140) redirect("/empresa/equipa?error=validation");
    ({ error } = await supabase.from("employees").insert({
      organization_id: organizationId, full_name, email, department_id, job_title,
      employment_type: value(form, "employment_type") || "collaborator",
      created_by: user.id,
    }));
    if (error) redirect("/empresa/equipa?error=save");
    revalidatePath("/empresa");
    revalidatePath("/empresa/equipa");
    redirect("/empresa/equipa?success=created");
  }

  if (kind === "meeting") {
    const title = value(form, "title");
    const startsAt = new Date(value(form, "starts_at"));
    const endsAt = new Date(value(form, "ends_at"));
    if (title.length < 2 || !Number.isFinite(startsAt.getTime()) || !Number.isFinite(endsAt.getTime()) || endsAt <= startsAt) {
      redirect("/empresa/reunioes?error=validation");
    }
    ({ error } = await supabase.from("meetings").insert({
      organization_id: organizationId, title,
      description: value(form, "description") || null,
      meeting_type: value(form, "meeting_type") || "team",
      starts_at: startsAt.toISOString(), ends_at: endsAt.toISOString(),
      meeting_url: value(form, "meeting_url") || null,
      agenda: value(form, "agenda") || null, created_by: user.id,
    }));
    if (error) redirect("/empresa/reunioes?error=save");
    revalidatePath("/empresa");
    revalidatePath("/empresa/reunioes");
    redirect("/empresa/reunioes?success=created");
  }

  if (kind === "cashflow") {
    const amount = Number(value(form, "amount"));
    const direction = value(form, "direction");
    const category = value(form, "category");
    if (!Number.isFinite(amount) || amount <= 0 || !["inflow", "outflow"].includes(direction) || category.length < 2) {
      redirect("/empresa/financas?error=validation");
    }
    ({ error } = await supabase.from("cashflow_entries").insert({
      organization_id: organizationId, direction, amount,
      currency: value(form, "currency") || "AOA", category,
      description: value(form, "description") || null,
      entry_date: value(form, "entry_date") || new Date().toISOString().slice(0, 10),
      created_by: user.id,
    }));
    if (error) redirect("/empresa/financas?error=save");
    revalidatePath("/empresa");
    revalidatePath("/empresa/financas");
    redirect("/empresa/financas?success=created");
  }

  if (kind === "forecast") {
    const period = value(form, "period_start");
    const expected_inflow = Number(value(form, "expected_inflow") || 0);
    const expected_outflow = Number(value(form, "expected_outflow") || 0);
    const scenario = value(form, "scenario") || "base";
    if (!/^\d{4}-\d{2}$/.test(period) || !Number.isFinite(expected_inflow) || !Number.isFinite(expected_outflow) ||
      expected_inflow < 0 || expected_outflow < 0 || !["conservative", "base", "optimistic"].includes(scenario)) {
      redirect("/empresa/previsoes?error=validation");
    }
    ({ error } = await supabase.from("financial_forecasts").upsert({
      organization_id: organizationId, period_start: period + "-01", scenario,
      currency: value(form, "currency") || "AOA", expected_inflow, expected_outflow,
      assumptions: value(form, "assumptions") || null, created_by: user.id,
    }, { onConflict: "organization_id,period_start,scenario,currency" }));
    if (error) redirect("/empresa/previsoes?error=save");
    revalidatePath("/empresa");
    revalidatePath("/empresa/previsoes");
    redirect("/empresa/previsoes?success=created");
  }

  redirect("/empresa?error=invalid");
}
