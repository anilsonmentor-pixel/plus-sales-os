import Link from "next/link";
import {price,type Course} from "@/lib/training";
import {getSite} from "@/lib/site-server";
import {Frame,session} from "./frame";

export default async function TrainingPage(){
 const {supabase,user,membership}=await session();
 const [site,{data,error},{data:mine},{data:isAdmin}]=await Promise.all([getSite(),
  supabase.from("courses").select("*").order("created_at",{ascending:false}),
  supabase.from("enrollments").select("course_id,status").eq("user_id",user.id),
  supabase.rpc("is_platform_admin")]);
 const courses=(data??[]) as Course[];
 const state=new Map((mine??[]).map(e=>[e.course_id,e.status]));
 return <Frame user={user} membership={membership}>
  <div className="portal-head"><div><p className="eyebrow">{site.training.kicker}</p><h1>{site.training.title} {site.training.titleHighlight}</h1><p>{site.training.text}</p></div>{isAdmin===true&&<Link className="primary action-link" href="/admin/formacao">Gerir formações</Link>}</div>
  {courses.length?<div className="course-grid">{courses.map(c=><Link key={c.id} className="course-card" href={`/formacao/${c.id}`}>{c.cover_url&&<img src={c.cover_url} alt=""/>}<div><small>{c.category} · {c.level}{c.instructor_id===user.id?" · És o formador":""}</small><h3>{c.title}</h3><p>{c.summary}</p><b>{state.get(c.id)==="approved"?"Inscrito ✓":state.get(c.id)==="pending"?"Pagamento em análise":price(c)}</b></div></Link>)}</div>
   :<div className="panel portal-note"><p>{error?"A área de formação ainda não está activa.":site.training.empty}</p></div>}
 </Frame>;
}
