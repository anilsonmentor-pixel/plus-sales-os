"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

async function getProjectWorkspace() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { data: membership, error } = await supabase.from("organization_members")
    .select("organization_id,role").eq("user_id", user.id).limit(1).maybeSingle();
  if (error) redirect("/login");
  if (!membership) redirect("/onboarding");
  if (!["owner","admin","manager"].includes(membership.role)) redirect("/projects?error=permission");
  return { supabase, user, organizationId: membership.organization_id, role: membership.role };
}
const validDate = (value: string) => !value || /^\d{4}-\d{2}-\d{2}$/.test(value);
const uuid = (value: string) => /^[0-9a-f-]{36}$/i.test(value);

export async function createProject(formData: FormData) {
  const title=String(formData.get("title")??"").trim();
  const service=String(formData.get("service")??"").trim();
  const contactId=String(formData.get("contact_id")??"").trim();
  const dealId=String(formData.get("deal_id")??"").trim();
  const startDate=String(formData.get("start_date")??"").trim();
  const dueDate=String(formData.get("due_date")??"").trim();
  const notes=String(formData.get("notes")??"").trim();
  if(title.length<2||title.length>160||service.length<2||service.length>120||notes.length>3000||!validDate(startDate)||!validDate(dueDate)||(startDate&&dueDate&&dueDate<startDate)) redirect("/projects?error=validation");
  const {supabase,user,organizationId}=await getProjectWorkspace();
  if(contactId){
    const {data}=await supabase.from("contacts").select("id").eq("id",contactId).eq("organization_id",organizationId).maybeSingle();
    if(!data) redirect("/projects?error=relation");
  }
  if(dealId){
    const {data}=await supabase.from("deals").select("id").eq("id",dealId).eq("organization_id",organizationId).maybeSingle();
    if(!data) redirect("/projects?error=relation");
  }
  const {error}=await supabase.from("projects").insert({
    organization_id:organizationId,contact_id:contactId||null,deal_id:dealId||null,
    title,service,start_date:startDate||null,due_date:dueDate||null,notes:notes||null,owner_id:user.id,status:"planning"
  });
  if(error) redirect("/projects?error=save");
  revalidatePath("/projects"); revalidatePath("/dashboard");
  redirect("/projects?success=created");
}

export async function createDeliverable(formData: FormData) {
  const projectId=String(formData.get("project_id")??"");
  const title=String(formData.get("title")??"").trim();
  const description=String(formData.get("description")??"").trim();
  const dueDate=String(formData.get("due_date")??"").trim();
  if(!uuid(projectId)||title.length<2||title.length>160||description.length>1000||!validDate(dueDate)) redirect("/projects?error=validation");
  const {supabase,organizationId}=await getProjectWorkspace();
  const {data:project}=await supabase.from("projects").select("id").eq("id",projectId).eq("organization_id",organizationId).maybeSingle();
  if(!project) redirect("/projects?error=relation");
  const {error}=await supabase.from("project_deliverables").insert({
    organization_id:organizationId,project_id:projectId,title,description:description||null,due_date:dueDate||null,status:"pending"
  });
  if(error) redirect("/projects?error=save");
  revalidatePath("/projects"); redirect("/projects?success=deliverable");
}

export async function updateProjectStatus(formData: FormData) {
  const id=String(formData.get("id")??"");
  const status=String(formData.get("status")??"");
  if(!uuid(id)||!["planning","active","on_hold","completed","cancelled"].includes(status)) redirect("/projects?error=validation");
  const {supabase,organizationId}=await getProjectWorkspace();
  const {error}=await supabase.from("projects").update({status,updated_at:new Date().toISOString()}).eq("id",id).eq("organization_id",organizationId);
  if(error) redirect("/projects?error=save");
  revalidatePath("/projects"); revalidatePath("/dashboard");
}

export async function updateDeliverableStatus(formData: FormData) {
  const id=String(formData.get("id")??"");
  const status=String(formData.get("status")??"");
  if(!uuid(id)||!["pending","in_progress","review","delivered"].includes(status)) redirect("/projects?error=validation");
  const {supabase,organizationId}=await getProjectWorkspace();
  const {error}=await supabase.from("project_deliverables").update({status,updated_at:new Date().toISOString()}).eq("id",id).eq("organization_id",organizationId);
  if(error) redirect("/projects?error=save");
  revalidatePath("/projects");
}

export async function createProjectExpense(formData: FormData) {
  const projectId=String(formData.get("project_id")??"");
  const rawAmount=String(formData.get("amount")??"").trim().replace(",",".");
  const amount=Number(rawAmount);
  const currency=String(formData.get("currency")??"");
  const category=String(formData.get("category")??"").trim();
  const description=String(formData.get("description")??"").trim();
  const spentOn=String(formData.get("spent_on")??"").trim();
  if(!uuid(projectId)||!/^\\d{1,12}(?:\\.\\d{1,2})?$/.test(rawAmount)||!Number.isFinite(amount)||amount<=0||!Number.isSafeInteger(Math.round(amount*100))||!["AOA","USD","EUR"].includes(currency)||category.length<2||category.length>60||description.length>1000||!validDate(spentOn)) redirect("/projects?error=expense_validation");
  const {supabase,user,organizationId}=await getProjectWorkspace();
  const {data:project}=await supabase.from("projects").select("id").eq("id",projectId).eq("organization_id",organizationId).maybeSingle();
  if(!project) redirect("/projects?error=relation");
  const {error}=await supabase.from("project_expenses").insert({
    organization_id:organizationId,project_id:projectId,amount:amount.toFixed(2),currency,
    category,description:description||null,spent_on:spentOn||new Date().toISOString().slice(0,10),
    created_by:user.id,status:"recorded"
  });
  if(error) redirect("/projects?error=expense_save");
  revalidatePath("/projects"); revalidatePath("/finance"); revalidatePath("/dashboard");
  redirect("/projects?success=expense");
}

export async function voidProjectExpense(formData: FormData) {
  const id=String(formData.get("id")??"");
  const reason=String(formData.get("reason")??"").trim();
  if(!uuid(id)||reason.length<3||reason.length>300) redirect("/projects?error=expense_validation");
  const {supabase,user,organizationId,role}=await getProjectWorkspace();
  if(role!=="owner"&&role!=="admin") redirect("/projects?error=expense_permission");
  const {error}=await supabase.from("project_expenses").update({
    status:"voided",voided_by:user.id,voided_at:new Date().toISOString(),void_reason:reason
  }).eq("id",id).eq("organization_id",organizationId).eq("status","recorded");
  if(error) redirect("/projects?error=expense_save");
  revalidatePath("/projects"); revalidatePath("/finance"); revalidatePath("/dashboard");
}
