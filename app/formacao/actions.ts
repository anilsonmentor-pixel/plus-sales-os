"use server";
import {revalidatePath} from "next/cache";
import {redirect} from "next/navigation";
import {session} from "./frame";

const text=(f:FormData,k:string,max=2000)=>String(f.get(k)??"").trim().slice(0,max);
const https=(value:string)=>/^https:\/\//i.test(value)?value:"";

export async function enroll(form:FormData){
 const {supabase}=await session(),id=text(form,"course",40);
 const {error}=await supabase.rpc("request_enrollment",{target:id,reference:text(form,"reference",120)});
 revalidatePath(`/formacao/${id}`);
 redirect(`/formacao/${encodeURIComponent(id)}${error?"?erro=1":""}`);
}
export async function toggleLesson(form:FormData){
 const {supabase,user}=await session(),lesson=text(form,"lesson",40);
 if(form.get("done")==="1")await supabase.from("lesson_progress").delete().eq("user_id",user.id).eq("lesson_id",lesson);
 else await supabase.from("lesson_progress").upsert({user_id:user.id,lesson_id:lesson});
 revalidatePath(`/formacao/${text(form,"course",40)}`);
}
/* A base de dados só aceita estas alterações ao formador do curso ou ao administrador. */
export async function saveLesson(form:FormData){
 const {supabase}=await session(),course=text(form,"course",40),id=text(form,"id",40),live=text(form,"live_at",16);
 let error;
 if(form.get("intent")==="delete")({error}=await supabase.from("lessons").delete().eq("id",id));
 else{
  const row={course_id:course,position:Math.max(1,Math.trunc(Number(form.get("position"))||1)),title:text(form,"title",160),description:text(form,"description"),
   video_url:https(text(form,"video_url",500)),meeting_url:https(text(form,"meeting_url",500)),materials_url:https(text(form,"materials_url",500)),
   live_at:live?new Date(`${live}:00+01:00`).toISOString():null,is_preview:form.get("is_preview")==="on"};
  ({error}=id?await supabase.from("lessons").update(row).eq("id",id):await supabase.from("lessons").insert(row));
 }
 revalidatePath(`/formacao/${course}`,"layout");
 redirect(`/formacao/${encodeURIComponent(course)}/gerir?estado=${error?"erro":"ok"}`);
}
