import Link from "next/link";
import {price,when,type Course} from "@/lib/training";
import {AdminNav,Denied,requireAdmin} from "../guard";
import {reviewEnrollment,saveCourse} from "./actions";

const messages:Record<string,string>={guardado:"Formação guardada.",revisto:"Inscrição actualizada.",formador:"Formação guardada, mas não existe conta com o email do formador.",erro:"Não foi possível guardar. Verifica os campos."};

function CourseForm({course}:{course?:Course}){
 return <form action={saveCourse} className="portal-form">
  <input type="hidden" name="id" value={course?.id??""}/>
  <label>Título<input name="title" required minLength={3} maxLength={140} defaultValue={course?.title}/></label>
  <label>Resumo<input name="summary" maxLength={300} defaultValue={course?.summary}/></label>
  <label className="wide">Descrição<textarea name="description" rows={4} defaultValue={course?.description}/></label>
  <label>Categoria<input name="category" defaultValue={course?.category??"Marketing"}/></label>
  <label>Nível<input name="level" defaultValue={course?.level??"Iniciante"}/></label>
  <label>Preço<input name="price" type="number" min="0" step="0.01" defaultValue={course?.price??0}/></label>
  <label>Moeda<select name="currency" defaultValue={course?.currency??"AOA"}><option>AOA</option><option>USD</option><option>EUR</option></select></label>
  <label className="wide">Imagem de capa (ligação)<input name="cover_url" defaultValue={course?.cover_url??"/images/apresentacao.webp"}/></label>
  <label>Nome do formador<input name="instructor_name" defaultValue={course?.instructor_name}/></label>
  <label>Email da conta do formador<input name="instructor_email" type="email" placeholder={course?.instructor_id?"Já atribuído; escreve para mudar":"Opcional"}/></label>
  <label className="wide">Sobre o formador<textarea name="instructor_bio" rows={2} defaultValue={course?.instructor_bio}/></label>
  <label className="wide">Como pagar (IBAN, Multicaixa Express…)<textarea name="payment_instructions" rows={3} defaultValue={course?.payment_instructions}/></label>
  <label className="check"><input type="checkbox" name="published" defaultChecked={course?.published}/>Publicada</label>
  <button className="primary" type="submit">Guardar formação</button>
 </form>;
}

export default async function AdminTraining({searchParams}:{searchParams:Promise<{estado?:string}>}){
 const {supabase,allowed,ready}=await requireAdmin();
 if(!allowed)return <Denied ready={ready}/>;
 const {estado}=await searchParams;
 const [{data:courses},{data:enrollments}]=await Promise.all([
  supabase.from("courses").select("*").order("created_at",{ascending:false}),
  supabase.from("enrollments").select("id,status,payment_reference,student_name,student_email,amount,currency,created_at,courses(title)").order("created_at",{ascending:false}).limit(100),
 ]);
 return <main className="admin"><AdminNav current="formacao"/><div className="portal">
  {estado&&<p className="panel" role="status">{messages[estado]}</p>}
  <section className="panel"><h2>Inscrições e pagamentos</h2><p>Confirma no banco antes de aprovar.</p>
   {enrollments?.length?<div className="table-scroll"><table className="portal-table"><thead><tr><th>Data</th><th>Aluno</th><th>Formação</th><th>Valor</th><th>Referência</th><th>Estado</th></tr></thead><tbody>{enrollments.map(e=>{const course=Array.isArray(e.courses)?e.courses[0]:e.courses;return <tr key={e.id}><td>{when(e.created_at)}</td><td>{e.student_name||"—"}<br/><small>{e.student_email}</small></td><td>{course?.title}</td><td>{price({price:e.amount,currency:e.currency})}</td><td>{e.payment_reference||"—"}</td>
    <td><form action={reviewEnrollment} className="review"><input type="hidden" name="id" value={e.id}/><b className={`status ${e.status}`}>{({pending:"Pendente",approved:"Aprovada",rejected:"Recusada"} as Record<string,string>)[e.status]}</b>{e.status!=="approved"&&<button name="status" value="approved">Aprovar</button>}{e.status!=="rejected"&&<button name="status" value="rejected">{e.status==="approved"?"Retirar acesso":"Recusar"}</button>}</form></td></tr>;})}</tbody></table></div>:<p>Ainda não há inscrições.</p>}
  </section>
  <section className="panel"><h2>Nova formação</h2><CourseForm/></section>
  {(courses as Course[]|null)?.map(c=><details className="panel" key={c.id}><summary><b>{c.title}</b> · {price(c)} · {c.published?"Publicada":"Rascunho"}</summary><p><Link href={`/formacao/${c.id}/gerir`}>Gerir aulas ↗</Link></p><CourseForm course={c}/></details>)}
 </div></main>;
}
