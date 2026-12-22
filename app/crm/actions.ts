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
    .select("organization_id")
    .eq("user_id", user.id)
    .limit(1)
    .maybeSingle();

  if (error) throw new Error("Não foi possível identificar o espaço de trabalho.");
  if (!membership) redirect("/onboarding");
  return { supabase, user, organizationId: membership.organization_id };
}

export async function createContact(formData: FormData) {
  const firstName = String(formData.get("first_name") ?? "").trim();
  const lastName = String(formData.get("last_name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const phone = String(formData.get("phone") ?? "").trim();
  const company = String(formData.get("company") ?? "").trim();
  const source = String(formData.get("source") ?? "").trim();
  if (firstName.length < 2 || firstName.length > 80) redirect("/crm?error=contact");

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
