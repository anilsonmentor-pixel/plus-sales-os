"use server";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
export async function updateProfile(formData: FormData) {
 const fullName=String(formData.get("full_name")??"").trim();
 if(fullName.length<2||fullName.length>100) redirect("/settings?error=validation");
 const supabase=await createClient();
 const {data:{user}}=await supabase.auth.getUser();
 if(!user) redirect("/login");
 const {error}=await supabase.auth.updateUser({data:{full_name:fullName}});
 redirect(error?"/settings?error=save":"/settings?success=profile");
}