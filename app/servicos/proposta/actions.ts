"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
async function workspace(){
 const supabase=await createClient(); const {data:{user}}=await supabase.auth.getUser();
 if(!user) redirect("/login");
 const {data:member}=await supabase.from("organization_members").select("organization_id,role").eq("user_id",user.id).limit(1).maybeSingle();
 if(!member) redirect("/onboarding");
 if(!["owner","admin","manager","sales"].includes(member.role)) redirect("/dashboard");
 return {supabase,user,organizationId:member.organization_id,role:member.role};
}
export async function createProposal(formData:FormData){
 const title=String(formData.get("title")??"").trim(), clientName=String(formData.get("client_name")??"").trim();
 const clientContact=String(formData.get("client_contact")??"").trim(), contactId=String(formData.get("contact_id")??"").trim();
 const dealId=String(formData.get("deal_id")??"").trim(), service=String(formData.get("service")??"").trim();
 const amount=Number(formData.get("amount")??0), currency=String(formData.get("currency")??"AOA");
 const scope=String(formData.get("scope")??"").trim(), deadline=String(formData.get("delivery_deadline")??"").trim();
 const validity=String(formData.get("validity_date")??"").trim();
 if(title.length<2||title.length>160||clientName.length<2||clientName.length>160||clientContact.length>160||service.length<2||service.length>120||!Number.isFinite(amount)||amount<=0||!["AOA","USD","EUR"].includes(currency)||scope.length<2||scope.length>10000||deadline.length<1||deadline.length>160||(validity&&!/^\d{4}-\d{2}-\d{2}$/.test(validity))) redirect("/servicos/proposta?error=validation");
 const {supabase,user,organizationId}=await workspace();
 if(contactId){const {data}=await supabase.from("contacts").select("id").eq("id",contactId).eq("organization_id",organizationId).maybeSingle();if(!data) redirect("/servicos/proposta?error=relation");}
 if(dealId){const {data}=await supabase.from("deals").select("id").eq("id",dealId).eq("organization_id",organizationId).maybeSingle();if(!data) redirect("/servicos/proposta?error=relation");}
 const {error}=await supabase.from("proposals").insert({organization_id:organizationId,contact_id:contactId||null,deal_id:dealId||null,title,client_name:clientName,client_contact:clientContact||null,service,amount,currency,scope,delivery_deadline:deadline,validity_date:validity||null,status:"draft",created_by:user.id});
 if(error) redirect("/servicos/proposta?error=save");
 revalidatePath("/servicos/proposta");revalidatePath("/crm");redirect("/servicos/proposta?success=created");
}
export async function updateProposalStatus(formData:FormData){
 const id=String(formData.get("id")??""),status=String(formData.get("status")??"");
 if(!/^[0-9a-f-]{36}$/i.test(id)||!["sent","accepted","rejected","expired"].includes(status)) redirect("/servicos/proposta?error=validation");
 const {supabase,user,organizationId,role}=await workspace();
 if(status==="accepted"&&!["owner","admin","manager"].includes(role)) redirect("/servicos/proposta?error=permission");
 const {data:p}=await supabase.from("proposals").select("id,title,client_name,contact_id,deal_id,service,amount,currency,scope,delivery_deadline,status").eq("id",id).eq("organization_id",organizationId).maybeSingle();
 if(!p) redirect("/servicos/proposta?error=missing");
 if(p.status==="accepted"&&status!=="accepted") redirect("/servicos/proposta?error=accepted");
 if(status==="accepted"&&p.status!=="accepted"){
  const deadlineDate=/^\\d{4}-\\d{2}-\\d{2}$/.test(p.delivery_deadline)?p.delivery_deadline:null;
  const deliverableTitle=("Entrega contratada: "+p.service).slice(0,160);
  const projectNotes=[
   "Projecto criado a partir da proposta aceite.",
   "Cliente: "+p.client_name,
   "Valor contratado: "+new Intl.NumberFormat("pt-PT",{maximumFractionDigits:2}).format(Number(p.amount))+" "+p.currency,
   "Prazo acordado: "+p.delivery_deadline,
   "Escopo contratado:",
   p.scope
  ].join("\\n");
  const {data:existingProject}=await supabase.from("projects").select("id").eq("proposal_id",p.id).eq("organization_id",organizationId).maybeSingle();
  let projectId=existingProject?.id;
  if(!projectId){
   const {data:createdProject,error:projectError}=await supabase.from("projects").insert({
    organization_id:organizationId,contact_id:p.contact_id,deal_id:p.deal_id,proposal_id:p.id,
    title:p.title,service:p.service,status:"planning",due_date:deadlineDate,notes:projectNotes,owner_id:user.id
   }).select("id").single();
   if(projectError||!createdProject){
    const {data:recoveredProject}=await supabase.from("projects").select("id").eq("proposal_id",p.id).eq("organization_id",organizationId).maybeSingle();
    projectId=recoveredProject?.id;
   }else projectId=createdProject.id;
  }
  if(!projectId) redirect("/servicos/proposta?error=project");
  const {data:existingDeliverable}=await supabase.from("project_deliverables")
   .select("id").eq("project_id",projectId).eq("organization_id",organizationId).eq("title",deliverableTitle).maybeSingle();
  if(!existingDeliverable){
   const {error:deliverableError}=await supabase.from("project_deliverables").insert({
    organization_id:organizationId,project_id:projectId,title:deliverableTitle,
    description:p.scope,due_date:deadlineDate,status:"pending"
   });
   if(deliverableError) redirect("/servicos/proposta?error=project");
  }
  const {error}=await supabase.from("proposals").update({status:"accepted",accepted_at:new Date().toISOString(),project_id:projectId,updated_at:new Date().toISOString()}).eq("id",id).eq("organization_id",organizationId);
  if(error) redirect("/servicos/proposta?error=save");
  if(p.deal_id) await supabase.from("deals").update({stage:"won"}).eq("id",p.deal_id).eq("organization_id",organizationId);
 }else{
  const {error}=await supabase.from("proposals").update({status,updated_at:new Date().toISOString()}).eq("id",id).eq("organization_id",organizationId);
  if(error) redirect("/servicos/proposta?error=save");
 }
 revalidatePath("/servicos/proposta");revalidatePath("/projects");revalidatePath("/crm");revalidatePath("/dashboard");
 redirect("/servicos/proposta?success="+(status==="accepted"?"accepted":"updated"));
}