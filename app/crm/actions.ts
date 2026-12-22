"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

async function getWorkspace() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: membership, error } = await supabase
    .from("organization_members")
    .select("organization_id, role")
    .eq("user_id", user.id)
    .limit(1)
    .maybeSingle();

  if (error) throw new Error("Não foi possível identificar o espaço de trabalho.");
  if (!membership) redirect("/onboarding");
  return { supabase, user, organizationId: membership.organization_id, role: membership.role };
}

async function contactBelongsToWorkspace(
  supabase: Awaited<ReturnType<typeof createClient>>,
  contactId: string,
  organizationId: string,
) {
  if (!contactId) return true;
  const { data, error } = await supabase
    .from("contacts")
    .select("id")
    .eq("id", contactId)
    .eq("organization_id", organizationId)
    .maybeSingle();
  return !error && Boolean(data);
}

export async function createContact(formData: FormData) {
  const firstName = String(formData.get("first_name") ?? "").trim();
  const lastName = String(formData.get("last_name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const phone = String(formData.get("phone") ?? "").trim();
  const company = String(formData.get("company") ?? "").trim();
  const source = String(formData.get("source") ?? "").trim();
  if (firstName.length < 2 || firstName.length > 80 || lastName.length > 80 ||
      email.length > 254 || phone.length > 40 || company.length > 120 || source.length > 80) {
    redirect("/crm?error=contact");
  }

  const { supabase, user, organizationId } = await getWorkspace();
  const { error } = await supabase.from("contacts").insert({
    organization_id: organizationId,
    first_name: firstName,
    last_name: lastName || null,
    email: email || null,
    phone: phone || null,
    company: company || null,
    source: source || null,
    created_by: user.id,
  });
  if (error) redirect("/crm?error=save");
  revalidatePath("/crm");
  revalidatePath("/");
  redirect("/crm?success=contact");
}

export async function createDeal(formData: FormData) {
  const title = String(formData.get("title") ?? "").trim();
  const amount = Number(formData.get("amount") ?? 0);
  const currency = String(formData.get("currency") ?? "AOA");
  const stage = String(formData.get("stage") ?? "new");
  const contactId = String(formData.get("contact_id") ?? "").trim();
  const allowedStages = ["new", "qualified", "proposal", "negotiation", "won", "lost"];
  if (title.length < 2 || title.length > 160 || !Number.isFinite(amount) || amount < 0 ||
      !["AOA", "USD", "EUR"].includes(currency) || !allowedStages.includes(stage)) {
    redirect("/crm?error=deal");
  }

  const { supabase, user, organizationId } = await getWorkspace();
  if (!(await contactBelongsToWorkspace(supabase, contactId, organizationId))) {
    redirect("/crm?error=contact");
  }
  const { error } = await supabase.from("deals").insert({
    organization_id: organizationId,
    title,
    amount,
    currency,
    stage,
    contact_id: contactId || null,
    owner_id: user.id,
  });
  if (error) redirect("/crm?error=save");
  revalidatePath("/crm");
  revalidatePath("/");
  redirect("/crm?success=deal");
}

export async function updateDealStage(formData: FormData) {
  const id = String(formData.get("id") ?? "");
  const stage = String(formData.get("stage") ?? "");
  if (!id || !["new", "qualified", "proposal", "negotiation", "won", "lost"].includes(stage)) {
    redirect("/crm?error=deal");
  }
  const { supabase, organizationId } = await getWorkspace();
  const { error } = await supabase.from("deals").update({ stage }).eq("id", id).eq("organization_id", organizationId);
  if (error) redirect("/crm?error=save");
  revalidatePath("/crm");
  revalidatePath("/");
}

export async function deleteContact(formData: FormData) {
  const id = String(formData.get("id") ?? "");
  if (!id) redirect("/crm?error=contact");
  const { supabase, organizationId } = await getWorkspace();
  const { error } = await supabase.from("contacts").delete().eq("id", id).eq("organization_id", organizationId);
  if (error) redirect("/crm?error=delete");
  revalidatePath("/crm");
  revalidatePath("/");
}

export async function createTask(formData: FormData) {
  const title = String(formData.get("title") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const dueValue = String(formData.get("due_at") ?? "").trim();
  const dueDate = dueValue ? new Date(dueValue) : null;
  if (title.length < 2 || title.length > 160 || description.length > 500 ||
      (dueDate && Number.isNaN(dueDate.getTime()))) {
    redirect("/crm?error=task");
  }

  const { supabase, user, organizationId } = await getWorkspace();
  const { error } = await supabase.from("tasks").insert({
    organization_id: organizationId,
    title,
    description: description || null,
    due_at: dueDate ? dueDate.toISOString() : null,
    assigned_to: user.id,
    created_by: user.id,
  });
  if (error) redirect("/crm?error=save");
  revalidatePath("/crm");
  revalidatePath("/");
  redirect("/crm?success=task");
}

export async function updateTaskStatus(formData: FormData) {
  const id = String(formData.get("id") ?? "");
  const status = String(formData.get("status") ?? "");
  if (!id || !["open", "in_progress", "done", "cancelled"].includes(status)) redirect("/crm?error=task");
  const { supabase, organizationId } = await getWorkspace();
  const { error } = await supabase.from("tasks").update({ status }).eq("id", id).eq("organization_id", organizationId);
  if (error) redirect("/crm?error=save");
  revalidatePath("/crm");
  revalidatePath("/");
}

export async function createPayment(formData: FormData) {
  const amount = Number(formData.get("amount") ?? 0);
  const currency = String(formData.get("currency") ?? "AOA");
  const method = String(formData.get("method") ?? "");
  const reference = String(formData.get("reference") ?? "").trim();
  const contactId = String(formData.get("contact_id") ?? "").trim();
  if (!Number.isFinite(amount) || amount <= 0 || !["AOA", "USD", "EUR"].includes(currency) ||
      !["multicaixa_express", "bank_transfer", "visa", "mastercard", "other"].includes(method) ||
      reference.length > 120) {
    redirect("/crm?error=payment");
  }

  const { supabase, organizationId, role } = await getWorkspace();
  if (role !== "owner" && role !== "admin") redirect("/crm?error=payment_permission");
  if (!(await contactBelongsToWorkspace(supabase, contactId, organizationId))) {
    redirect("/crm?error=contact");
  }
  const { error } = await supabase.from("payments").insert({
    organization_id: organizationId,
    contact_id: contactId || null,
    amount,
    currency,
    method,
    reference: reference || null,
    status: "pending",
  });
  if (error) redirect("/crm?error=payment_permission");
  revalidatePath("/crm");
  revalidatePath("/");
  redirect("/crm?success=payment");
}

export async function updatePaymentStatus(formData: FormData) {
  const id = String(formData.get("id") ?? "");
  const status = String(formData.get("status") ?? "");
  if (!id || !["pending", "under_review", "confirmed", "rejected", "refunded"].includes(status)) redirect("/crm?error=payment");
  const { supabase, organizationId, role } = await getWorkspace();
  if (role !== "owner" && role !== "admin") redirect("/crm?error=payment_permission");
  const { error } = await supabase.from("payments").update({
    status,
    paid_at: status === "confirmed" ? new Date().toISOString() : null,
  }).eq("id", id).eq("organization_id", organizationId);
  if (error) redirect("/crm?error=payment_permission");
  revalidatePath("/crm");
  revalidatePath("/");
}
