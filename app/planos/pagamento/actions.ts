"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getPaymentDetails, getPlanPrice, type PaidPlanKey } from "../payment-config";

export async function submitManualPayment(formData: FormData) {
  const planKey=String(formData.get("plan_key")??"") as PaidPlanKey;
  const method=String(formData.get("method")??"");
  const reference=String(formData.get("reference")??"").trim();
  const proof=formData.get("proof");
  const details=getPaymentDetails();
  const amount=getPlanPrice(planKey);

  if(!amount || !["multicaixa_express","bank_transfer"].includes(method) ||
    (method==="multicaixa_express"&&!details.expressPhone) ||
    (method==="bank_transfer"&&!details.iban) ||
    reference.length>120 || !(proof instanceof File) || proof.size<1 ||
    proof.size>3*1024*1024 || !["application/pdf","image/jpeg","image/png","image/webp"].includes(proof.type)) {
    redirect("/planos/pagamento?error=configuration");
  }

  const supabase=await createClient();
  const {data:{user}}=await supabase.auth.getUser();
  if(!user) redirect("/login");

  const {data:membership}=await supabase.from("organization_members")
    .select("organization_id").eq("user_id",user.id).limit(1).maybeSingle();
  if(!membership) redirect("/onboarding");

  const requestId=randomUUID();
  const safeName=proof.name.replace(/[^a-zA-Z0-9._-]/g,"_").slice(-90)||"comprovativo";
  const path=`${membership.organization_id}/${user.id}/${requestId}-${safeName}`;
  const {error:uploadError}=await supabase.storage.from("subscription-proofs").upload(path,proof,{
    contentType:proof.type,upsert:false,
  });
  if(uploadError) redirect("/planos/pagamento?error=upload");

  const {error}=await supabase.from("subscription_payment_requests").insert({
    id:requestId,organization_id:membership.organization_id,submitted_by:user.id,
    plan_key:planKey,amount,currency:"AOA",method,payer_reference:reference||null,
    proof_path:path,status:"pending",
  });
  if(error) redirect("/planos/pagamento?error=save");

  revalidatePath("/planos");
  revalidatePath("/planos/validacao");
  redirect("/planos/pagamento?success=submitted");
}

export async function reviewManualPayment(formData: FormData) {
  const id=String(formData.get("id")??"");
  const status=String(formData.get("status")??"");
  const note=String(formData.get("note")??"").trim();
  if(!/^[0-9a-f-]{36}$/i.test(id)||!["confirmed","rejected"].includes(status)||note.length>300)
    redirect("/planos/validacao?error=invalid");

  const supabase=await createClient();
  const {data:{user}}=await supabase.auth.getUser();
  if(!user) redirect("/login");
  const {data:membership}=await supabase.from("organization_members")
    .select("organization_id,role").eq("user_id",user.id).limit(1).maybeSingle();
  if(!membership||!["owner","admin"].includes(membership.role))
    redirect("/planos/validacao?error=permission");

  const {data:request,error:readError}=await supabase.from("subscription_payment_requests")
    .select("id,organization_id,plan_key,status").eq("id",id)
    .eq("organization_id",membership.organization_id).maybeSingle();
  if(readError||!request||request.status!=="pending")
    redirect("/planos/validacao?error=state");

  const {error:updateError}=await supabase.from("subscription_payment_requests").update({
    status,reviewed_by:user.id,reviewed_at:new Date().toISOString(),review_note:note||null,
  }).eq("id",id).eq("organization_id",membership.organization_id).eq("status","pending");
  if(updateError) redirect("/planos/validacao?error=save");

  if(status==="confirmed") {
    const now=new Date();
    const end=new Date(now);
    end.setDate(end.getDate()+30);
    const {error:subscriptionError}=await supabase.from("organization_subscriptions").upsert({
      organization_id:membership.organization_id,plan_key:request.plan_key,status:"active",
      trial_started_at:null,trial_ends_at:null,current_period_start:now.toISOString(),
      current_period_end:end.toISOString(),payment_provider:"manual",
      provider_customer_id:null,provider_subscription_id:null,updated_at:now.toISOString(),
    },{onConflict:"organization_id"});
    if(subscriptionError) redirect("/planos/validacao?error=subscription");
  }

  revalidatePath("/planos");
  revalidatePath("/planos/validacao");
  revalidatePath("/dashboard");
  redirect("/planos/validacao?success="+status);
}
