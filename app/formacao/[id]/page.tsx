import Link from "next/link";
import {notFound} from "next/navigation";
import {embedUrl,price,when,type Course,type Lesson} from "@/lib/training";
import {Frame,session} from "../frame";
import {enroll,toggleLesson} from "../actions";

export default async function CoursePage({params,searchParams}:{params:Promise<{id:string}>;searchParams:Promise<{erro?:string}>}){
 const {id}=await params,{erro}=await searchParams;
 const {supabase,user,membership}=await session();
 const {data}=await supabase.from("courses").select("*").eq("id",id).maybeSingle();
 if(!data)notFound();
 const course=data as Course;
 const [{data:lessons},{data:outline},{data:mine},{data:progress},{data:teach}]=await Promise.all([
  supabase.from("lessons").select("*").eq("course_id",id).order("position"),
  supabase.rpc("course_outline",{target:id}),
  supabase.from("enrollments").select("status").eq("course_id",id).eq("user_id",user.id).maybeSingle(),
  supabase.from("lesson_progress").select("lesson_id").eq("user_id",user.id),
  supabase.rpc("can_teach",{target:id})]);
 const open=(lessons??[]) as Lesson[],all=(outline??[]) as Pick<Lesson,"id"|"title"|"live_at"|"is_preview">[];
 const done=new Set((progress??[]).map(p=>p.lesson_id)),completed=all.filter(l=>done.has(l.id)).length,percent=all.length?Math.round(completed/all.length*100):0;
 const enrolled=mine?.status==="approved";
 return <Frame user={user} membership={membership}>
  <div className="portal-head"><div><p className="eyebrow">{course.category} · {course.level}</p><h1>{course.title}</h1><p>{course.summary}</p></div>{teach===true&&<Link className="primary action-link" href={`/formacao/${id}/gerir`}>Gerir aulas</Link>}</div>
  <div className="course-layout"><div>
   {enrolled&&all.length>0&&<div className="panel"><b>O teu progresso: {percent}%</b><progress max={100} value={percent}/></div>}
   {all.length===0&&<div className="panel"><p>O programa será publicado em breve.</p></div>}
   {all.map((item,i)=>{const lesson=open.find(l=>l.id===item.id),video=lesson?embedUrl(lesson.video_url):null;return <details className="panel lesson" key={item.id}>
    <summary><span>{done.has(item.id)?"✓":i+1}</span><b>{item.title}</b><small>{item.live_at?`Ao vivo: ${when(item.live_at)}`:lesson?(item.is_preview&&!enrolled?"Aula gratuita":""):"🔒"}</small></summary>
    {lesson?<div>{video&&<iframe src={video} title={lesson.title} allow="encrypted-media; picture-in-picture; fullscreen" allowFullScreen/>}<p>{lesson.description}</p>
     <p className="lesson-links">{lesson.video_url&&!video&&<a href={lesson.video_url} target="_blank" rel="noreferrer">Ver vídeo ↗</a>}{lesson.meeting_url&&<a href={lesson.meeting_url} target="_blank" rel="noreferrer">Entrar na sessão ao vivo ↗</a>}{lesson.materials_url&&<a href={lesson.materials_url} target="_blank" rel="noreferrer">Materiais ↗</a>}</p>
     <form action={toggleLesson}><input type="hidden" name="lesson" value={lesson.id}/><input type="hidden" name="course" value={id}/><input type="hidden" name="done" value={done.has(lesson.id)?"1":"0"}/><button className="outline" type="submit">{done.has(lesson.id)?"Marcar como por ver":"Concluí esta aula"}</button></form></div>
     :<p>Disponível depois da confirmação da inscrição.</p>}
   </details>;})}
  </div>
  <aside>
   <div className="panel">{course.cover_url&&<img className="cover" src={course.cover_url} alt=""/>}<strong className="price">{price(course)}</strong>
    {erro&&<p role="alert">Não foi possível registar a inscrição. Confirma a referência do pagamento.</p>}
    {enrolled?<p className="status approved">Estás inscrito.</p>:mine?.status==="pending"?<p className="status pending">Pagamento em análise. O acesso abre após a confirmação.</p>:course.published?<form action={enroll} className="portal-form single">
     <input type="hidden" name="course" value={id}/>
     {mine?.status==="rejected"&&<p className="status rejected">O pagamento anterior não foi confirmado. Envia de novo.</p>}
     {Number(course.price)>0&&<><p style={{whiteSpace:"pre-line"}}>{course.payment_instructions||"Contacta a organização para saber como pagar."}</p><label>Referência ou número do comprovativo<input name="reference" required minLength={3} maxLength={120}/></label></>}
     <button className="primary" type="submit">{Number(course.price)>0?"Já paguei, pedir acesso":"Inscrever-me"}</button></form>:<p>Formação em rascunho.</p>}
   </div>
   {(course.instructor_name||course.description)&&<div className="panel">{course.description&&<p>{course.description}</p>}{course.instructor_name&&<><h3>Formador: {course.instructor_name}</h3><p>{course.instructor_bio}</p></>}</div>}
  </aside></div>
 </Frame>;
}
