"use server";
import {revalidatePath} from "next/cache";
import {redirect} from "next/navigation";
import {createClient} from "@/lib/supabase/server";
export async function updateContactProfile(data:FormData){
 const id=String(data.get("id")??"");
 const first_name=String(data.get("first_name")??"").trim().slice(0,80);
 const last_name=String(data.get("last_name")??"").trim().slice(0,80);
 const email=String(data.get("email")??"").trim().toLowerCase().slice(0,254);
 const phone=String(data.get("phone")??"").trim().slice(0,40);
 const company=String(data.get("company")??"").trim().slice(0,120);
 const source=String(data.get("source")??"").trim().slice(0,80);
 const status=String(data.get("status")??"");
 const notes=String(data.get("notes")??"").trim().slice(0,5000);
 if(!id||first_name.length<2||!["lead","prospect","customer","inactive"].includes(status)) redirect("/crm?error=contact");
 const supabase=await createClient(); const {data:{user}}=await supabase.auth.getUser(); if(!user) redirect("/login");
 const {data:member}=await supabase.from("organization_members").select("organization_id").eq("user_id",user.id).limit(1).maybeSingle(); if(!member) redirect("/onboarding");
 const {error}=await supabase.from("contacts").update({first_name,last_name:last_name||null,email:email||null,phone:phone||null,company:company||null,source:source||null,status,notes:notes||null}).eq("id",id).eq("organization_id",member.organization_id);
 if(error) redirect(`/crm/contacts/${id}?error=save`);
 revalidatePath("/crm"); revalidatePath(`/crm/contacts/${id}`); redirect(`/crm/contacts/${id}?saved=profile`);
}
