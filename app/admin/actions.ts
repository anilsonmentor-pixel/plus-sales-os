"use server";
import {revalidatePath,revalidateTag} from "next/cache";
import {mergeSite} from "@/lib/site";
import {requireAdmin} from "./guard";

export async function publishSite(content:unknown){
 const {supabase,allowed}=await requireAdmin();
 if(!allowed)return {ok:false,message:"Sem permissão para publicar."};
 const {error}=await supabase.from("site_settings").upsert({id:"main",content:mergeSite(content)});
 if(error)return {ok:false,message:"Não foi possível publicar. Tenta novamente."};
 revalidateTag("site");revalidatePath("/","layout");
 return {ok:true,message:"Publicado. O site já mostra as alterações."};
}
