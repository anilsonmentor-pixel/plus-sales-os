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
  const amountCents = Math.round(amount * 100);
  const currency = String(formData.get("currency") ?? "AOA");
  const method = String(formData.get("method") ?? "");
  const reference = String(formData.get("reference") ?? "").trim();
  const proposalId = String(formData.get("proposal_id") ?? "");
  const returnTo = String(formData.get("return_to") ?? "/crm");
  const returnPath = returnTo === "/finance" ? "/finance" : "/crm";
  if (!Number.isFinite(amount) || amountCents <= 0 || !["AOA", "USD", "EUR"].includes(currency) ||
      !["multicaixa_express", "bank_transfer", "visa", "mastercard", "other"].includes(method) ||
      reference.length > 120 || !/^[0-9a-f-]{36}$/i.test(proposalId)) {
    redirect(returnPath+"?error=payment");
  }
  const { supabase, organizationId, role } = await getWorkspace();
  if (role !== "owner" && role !== "admin") redirect(returnPath+"?error=payment_permission");
  const { data: proposal, error: proposalError } = await supabase.from("proposals")
    .select("id,contact_id,amount,currency,status")
    .eq("id", proposalId).eq("organization_id", organizationId).maybeSingle();
  if (proposalError || !proposal || proposal.status !== "accepted" || proposal.currency !== currency ||
      !Number.isFinite(Number(proposal.amount)) || Number(proposal.amount) <= 0) {
    redirect(returnPath+"?error=payment_proposal");
  }
  const { data: existing, error: lookupError } = await supabase.from("payments")
    .select("amount,status,currency").eq("proposal_id", proposalId).eq("organization_id", organizationId);
  if (lookupError) redirect(returnPath+"?error=payment");
  const allocatedCents = (existing ?? [])
    .filter((payment) => payment.currency === currency && !["rejected", "refunded"].includes(payment.status))
    .reduce((sum, payment) => sum + Math.round(Number(payment.amount) * 100), 0);
  const contractCents = Math.round(Number(proposal.amount) * 100);
  if (allocatedCents + amountCents > contractCents) redirect(returnPath+"?error=payment_exceeds");
  const { error } = await supabase.from("payments").insert({
    organization_id: organizationId, contact_id: proposal.contact_id, proposal_id: proposalId,
    amount: amountCents / 100, currency, method, reference: reference || null, status: "pending",
  });
  if (error) redirect(returnPath+"?error=payment");
  revalidatePath("/crm"); revalidatePath("/finance"); revalidatePath("/dashboard");
  redirect(returnPath+"?success=payment");
}

export async function updatePaymentStatus(formData: FormData) {
  const id = String(formData.get("id") ?? "");
  const status = String(formData.get("status") ?? "");
  const returnTo = String(formData.get("return_to") ?? "/finance");
  const returnPath = returnTo === "/crm" ? "/crm" : "/finance";
  if (!/^[0-9a-f-]{36}$/i.test(id) ||
      !["pending", "under_review", "confirmed", "rejected", "refunded"].includes(status)) {
    redirect(returnPath+"?error=payment");
  }

  const { supabase, organizationId, role } = await getWorkspace();
  if (role !== "owner" && role !== "admin") redirect(returnPath+"?error=payment_permission");

  const { data: payment, error: paymentError } = await supabase
    .from("payments")
    .select("id,amount,currency,status,proposal_id")
    .eq("id", id)
    .eq("organization_id", organizationId)
    .maybeSingle();
  if (paymentError || !payment) redirect(returnPath+"?error=payment");

  const allowedTransitions: Record<string, string[]> = {
    pending: ["under_review", "confirmed", "rejected"],
    under_review: ["confirmed", "rejected"],
    confirmed: ["refunded"],
    rejected: [],
    refunded: [],
  };
  if (payment.status === status) redirect(returnPath+"?success=payment");
  if (!allowedTransitions[payment.status]?.includes(status)) redirect(returnPath+"?error=payment_transition");

  if (status === "confirmed") {
    const { data: proposal, error: proposalError } = await supabase
      .from("proposals")
      .select("id,amount,currency,status")
      .eq("id", payment.proposal_id)
      .eq("organization_id", organizationId)
      .maybeSingle();
    if (proposalError || !proposal || proposal.status !== "accepted" ||
        proposal.currency !== payment.currency || Number(payment.amount) <= 0) {
      redirect(returnPath+"?error=payment_proposal");
    }

    const { data: allocations, error: allocationError } = await supabase
      .from("payments")
      .select("amount,status,currency")
      .eq("proposal_id", payment.proposal_id)
      .eq("organization_id", organizationId);
    if (allocationError) redirect(returnPath+"?error=payment");

    const activeAllocation = (allocations ?? [])
      .filter((item) => item.currency === proposal.currency && !["rejected", "refunded"].includes(item.status))
      .reduce((sum, item) => sum + Math.round(Number(item.amount) * 100), 0);
    const contractValue = Math.round(Number(proposal.amount) * 100);
    if (!Number.isFinite(contractValue) || activeAllocation > contractValue) {
      redirect(returnPath+"?error=payment_exceeds");
    }
  }

  const update: { status: string; paid_at?: string } = { status };
  if (status === "confirmed") update.paid_at = new Date().toISOString();
  const { error } = await supabase
    .from("payments")
    .update(update)
    .eq("id", id)
    .eq("organization_id", organizationId);
  if (error) redirect(returnPath+"?error=payment");

  revalidatePath("/finance");
  revalidatePath("/crm");
  revalidatePath("/dashboard");
  revalidatePath("/");
  const returnTo = String(formData.get("return_to") ?? "");
  redirect(returnTo === "/crm" ? "/crm?success=payment" : "/finance?success=payment");
}

export async function convertInquiry(formData: FormData) {
  const id = String(formData.get("id") ?? "").trim();
  if (!/^[0-9a-f-]{36}$/i.test(id)) redirect("/crm?error=inquiry");

  const { supabase, user, organizationId, role } = await getWorkspace();
  if (!["owner", "admin", "manager", "sales"].includes(role)) redirect("/crm?error=inquiry_permission");

  const { data: inquiry, error: inquiryError } = await supabase
    .from("public_inquiries")
    .select("id,full_name,email,phone,status")
    .eq("id", id)
    .eq("organization_id", organizationId)
    .maybeSingle();

  if (inquiryError || !inquiry) redirect("/crm?error=inquiry");
  if (inquiry.status === "converted") redirect("/crm?success=inquiry");

  const { data: existingContact, error: contactLookupError } = await supabase
    .from("contacts")
    .select("id")
    .eq("organization_id", organizationId)
    .eq("email", inquiry.email)
    .limit(1)
    .maybeSingle();

  if (contactLookupError) redirect("/crm?error=inquiry");
  if (!existingContact) {
    const parts = inquiry.full_name.trim().split(/\s+/);
    const firstName = parts.shift() ?? inquiry.full_name;
    const lastName = parts.join(" ");
    const { error: createError } = await supabase.from("contacts").insert({
      organization_id: organizationId,
      first_name: firstName,
      last_name: lastName || null,
      email: inquiry.email,
      phone: inquiry.phone,
      source: "Formulário do site +VENDAS",
      status: "lead",
      created_by: user.id,
    });
    if (createError) redirect("/crm?error=inquiry");
  }

  const { error: updateError } = await supabase
    .from("public_inquiries")
    .update({ status: "converted" })
    .eq("id", id)
    .eq("organization_id", organizationId);
  if (updateError) redirect("/crm?error=inquiry");

  revalidatePath("/crm");
  revalidatePath("/dashboard");
  redirect("/crm?success=inquiry");
}
