import {createClient} from "@supabase/supabase-js";
import {mergeSite} from "./site";

/* Leitura pública do conteúdo. Se a base de dados ainda não estiver preparada, usa o original. */
export async function getSite(){
 const url=process.env.NEXT_PUBLIC_SUPABASE_URL,key=process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
 if(!url||!key)return mergeSite(null);
 try{
  const supabase=createClient(url,key,{auth:{persistSession:false},global:{fetch:(input,init)=>fetch(input,{...init,next:{revalidate:30,tags:["site"]},signal:AbortSignal.timeout(2500)})}});
  const {data}=await supabase.from("site_settings").select("content").eq("id","main").maybeSingle();
  return mergeSite(data?.content);
 }catch{return mergeSite(null);}
}
