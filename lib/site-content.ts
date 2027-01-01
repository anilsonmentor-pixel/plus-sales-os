import { createClient } from "@/lib/supabase/server";
export const pageKeys = ["sobre","plataforma","integracoes","servicos","seguranca","faq","design","navegacao","modulos"];
export async function published(key:string) {
 const s=await createClient();
 const {data}=await s.from("site_publications").select("content").eq("key",key).maybeSingle();
 return (data?.content ?? {}) as Record<string, any>;
}
