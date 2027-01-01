"use server";
import {revalidatePath} from "next/cache";
import {redirect} from "next/navigation";
import {requireAdmin} from "../guard";

const text=(f:FormData,k:string,max=2000)=>String(f.get(k)??"").trim().slice(0,max);
const done=(message:string):never=>{revalidatePath("/formacao","layout");revalidatePath("/admin/formacao");redirect(`/admin/formacao?estado=${message}`);};

export async function saveCourse(form:FormData){
 const {supabase,allowed}=await requireAdmin();if(!allowed)redirect("/admin");
 const id=text(form,"id",40),cover=text(form,"cover_url",500),price=Number(form.get("price"));
 const row={title:text(form,"title",140),summary:text(form,"summary",300),description:text(form,"description",4000),category:text(form,"category",60),level:text(form,"level",40),
  price:Number.isFinite(price)&&price>=0?price:0,currency:["AOA","USD","EUR"].includes(text(form,"currency",3))?text(form,"currency",3):"AOA",cover_url:/^(\/(?!\/)|https:\/\/)/.test(cover)?cover:"",
  instructor_name:text(form,"instructor_name",120),instructor_bio:text(form,"instructor_bio",1000),payment_instructions:text(form,"payment_instructions",1000),published:form.get("published")==="on"};
 const query=id?supabase.from("courses").update(row).eq("id",id):supabase.from("courses").insert(row);
 const {data,error}=await query.select("id").single();
 if(error||!data)done("erro");
 const email=text(form,"instructor_email",200);
 if(email){const {error:assign}=await supabase.rpc("set_course_instructor",{target:data!.id,instructor_email:email});if(assign)done("formador");}
 done("guardado");
}
export async function reviewEnrollment(form:FormData){
 const {supabase,user,allowed}=await requireAdmin();if(!allowed)redirect("/admin");
 const status=text(form,"status",10);if(status!=="approved"&&status!=="rejected")done("erro");
 const {error}=await supabase.from("enrollments").update({status,reviewed_at:new Date().toISOString(),reviewed_by:user.id}).eq("id",text(form,"id",40));
 done(error?"erro":"revisto");
}
