"use server";
import {revalidatePath,revalidateTag} from "next/cache";
import {mergeSite} from "@/lib/site";
import {requireAdmin} from "./guard";

export async function publishSite(content:unknown){
 const {supabase,allowed}=await requireAdmin();
 if(!allowed)return {ok:false,message:"Sem permissão para publicar. Confirma se esta conta está registada como administradora."};

 try{
  const {error}=await supabase.from("site_settings").upsert({id:"main",content:mergeSite(content)},{onConflict:"id"});
  if(error){
   if(error.code==="42P01"||error.code==="PGRST205")return {ok:false,message:"A tabela do editor não existe. Aplica a migração do editor no Supabase."};
   if(error.code==="42501")return {ok:false,message:"O Supabase recusou a gravação por falta de permissões. Verifica a conta em platform_admins e as políticas RLS."};
   return {ok:false,message:`Falha ao guardar no Supabase (${error.code||"erro"}). Nenhuma alteração foi confirmada.`};
  }
  revalidateTag("site");
  revalidatePath("/","layout");
  return {ok:true,message:"Publicado com sucesso. A página inicial foi actualizada."};
 }catch{
  return {ok:false,message:"O servidor interrompeu a publicação. As alterações continuam no editor; tenta novamente."};
 }
}
