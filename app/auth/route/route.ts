import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export async function GET(request:Request){
 const {origin}=new URL(request.url); const store=await cookies();
 const url=process.env.NEXT_PUBLIC_SUPABASE_URL; const key=process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
 if(!url||!key)return NextResponse.redirect(new URL("/login?error=configuration",origin));
 const supabase=createServerClient(url,key,{cookies:{getAll:()=>store.getAll(),setAll:(items:Array<{name:string;value:string;options?:Parameters<typeof store.set>[2]}>)=>items.forEach(({name,value,options})=>store.set(name,value,options))}});
 const {data:{user}}=await supabase.auth.getUser(); if(!user)return NextResponse.redirect(new URL("/login",origin));
 const {data:isPlatformAdmin}=await supabase.rpc("is_platform_admin");
 if(isPlatformAdmin===true)return NextResponse.redirect(new URL("/admin",origin));
 if(user.user_metadata?.sellmore_intake_completed !== true) return NextResponse.redirect(new URL("/onboarding/intake",origin));
 const {data:membership}=await supabase.from("organization_members").select("organization_id").eq("user_id",user.id).limit(1).maybeSingle();
 if(membership)return NextResponse.redirect(new URL("/dashboard",origin));
 const {data:clientAccess}=await supabase.rpc("has_client_portal_access");
 return NextResponse.redirect(new URL(clientAccess?"/cliente":"/onboarding",origin));
}
