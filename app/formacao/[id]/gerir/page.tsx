import Link from "next/link";
import {redirect} from "next/navigation";
import type {Lesson} from "@/lib/training";
import {Frame,session} from "../../frame";
import {saveLesson} from "../../actions";

const local=(date:string|null)=>date?new Date(new Date(date).getTime()+3600000).toISOString().slice(0,16):"";
function LessonForm({course,lesson,next}:{course:string;lesson?:Lesson;next:number}){
 return <form action={saveLesson} className="portal-form">
  <input type="hidden" name="course" value={course}/><input type="hidden" name="id" value={lesson?.id??""}/>
  <label>Título<input name="title" required minLength={2} maxLength={160} defaultValue={lesson?.title}/></label>
  <label>Ordem<input name="position" type="number" min="1" defaultValue={lesson?.position??next}/></label>
  <label className="wide">Descrição<textarea name="description" rows={3} defaultValue={lesson?.description}/></label>
  <label>Vídeo (YouTube ou Vimeo)<input name="video_url" type="url" placeholder="https://" defaultValue={lesson?.video_url}/></label>
  <label>Sessão ao vivo (Zoom, Meet…)<input name="meeting_url" type="url" placeholder="https://" defaultValue={lesson?.meeting_url}/></label>
  <label>Materiais<input name="materials_url" type="url" placeholder="https://" defaultValue={lesson?.materials_url}/></label>
  <label>Data ao vivo (hora de Luanda)<input name="live_at" type="datetime-local" defaultValue={local(lesson?.live_at??null)}/></label>
  <label className="check"><input type="checkbox" name="is_preview" defaultChecked={lesson?.is_preview}/>Aula gratuita de amostra</label>
  <button className="primary" type="submit">Guardar aula</button>
  {lesson&&<button className="outline" type="submit" name="intent" value="delete">Eliminar aula</button>}
 </form>;
}
export default async function TeachPage({params,searchParams}:{params:Promise<{id:string}>;searchParams:Promise<{estado?:string}>}){
 const {id}=await params,{estado}=await searchParams;
 const {supabase,user,membership}=await session();
 const {data:teach}=await supabase.rpc("can_teach",{target:id});
 if(teach!==true)redirect(`/formacao/${id}`);
 const [{data:course},{data:lessons},{data:students}]=await Promise.all([
  supabase.from("courses").select("title").eq("id",id).single(),
  supabase.from("lessons").select("*").eq("course_id",id).order("position"),
  supabase.from("enrollments").select("id,student_name,student_email").eq("course_id",id).eq("status","approved")]);
 const list=(lessons??[]) as Lesson[];
 return <Frame user={user} membership={membership}>
  <div className="portal-head"><div><p className="eyebrow">ÁREA DO FORMADOR</p><h1>{course?.title}</h1></div><Link className="outline action-link" href={`/formacao/${id}`}>Ver como aluno</Link></div>
  {estado&&<p className="panel" role="status">{estado==="ok"?"Alterações guardadas.":"Não foi possível guardar."}</p>}
  {list.map(l=><details className="panel" key={l.id}><summary><b>{l.position}. {l.title}</b></summary><LessonForm course={id} lesson={l} next={l.position}/></details>)}
  <section className="panel"><h2>Nova aula</h2><LessonForm key={list.length} course={id} next={list.length+1}/></section>
  <section className="panel"><h2>Alunos inscritos ({students?.length??0})</h2>{students?.map(s=><p key={s.id}>{s.student_name||s.student_email} · <small>{s.student_email}</small></p>)}</section>
 </Frame>;
}
