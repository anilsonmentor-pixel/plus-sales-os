import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createProject, createDeliverable, updateProjectStatus, updateDeliverableStatus } from "./actions";
import "./projects.css";

const projectStatus:Record<string,string>={planning:"Planeamento",active:"Em execução",on_hold:"Em pausa",completed:"Concluído",cancelled:"Cancelado"};
const deliverableStatus:Record<string,string>={pending:"Por iniciar",in_progress:"Em execução",review:"Em revisão",delivered:"Entregue"};
const dateLabel=(date:string|null)=>date?new Date(date+"T12:00:00").toLocaleDateString("pt-PT"):"Sem prazo";
const money=(amount:number,currency:string)=>new Intl.NumberFormat("pt-PT",{style:"currency",currency,maximumFractionDigits:2}).format(amount);

export default async function ProjectsPage({searchParams}:{searchParams:Promise<{success?:string;error?:string}>}){
 const params=await searchParams;
 const supabase=await createClient();
 const {data:{user}}=await supabase.auth.getUser();
 if(!user) redirect("/login");
 const {data:membership}=await supabase.from("organization_members").select("organization_id,role").eq("user_id",user.id).limit(1).maybeSingle();
 if(!membership) redirect("/onboarding");
 const orgId=membership.organization_id;
 const canManage=["owner","admin","manager"].includes(membership.role);
 const [{data:projects},{data:contacts},{data:deals},{data:contracts}]=await Promise.all([
  supabase.from("projects").select("id,title,service,status,start_date,due_date,notes,created_at,contacts(first_name,last_name),deals(title),project_deliverables(id,title,description,status,due_date)").eq("organization_id",orgId).order("updated_at",{ascending:false}).limit(100),
  supabase.from("contacts").select("id,first_name,last_name,company").eq("organization_id",orgId).order("created_at",{ascending:false}).limit(100),
  supabase.from("deals").select("id,title,amount,currency").eq("organization_id",orgId).order("created_at",{ascending:false}).limit(100),
  supabase.from("proposals").select("id,project_id,title,amount,currency,delivery_deadline,scope").eq("organization_id",orgId).eq("status","accepted").not("project_id","is",null).order("accepted_at",{ascending:false}).limit(200)
 ]);
 const rows=projects??[];
 const contractByProject=new Map((contracts??[]).filter(p=>p.project_id).map(p=>[p.project_id,p]));
 const active=rows.filter(p=>p.status==="active").length;
 const complete=rows.filter(p=>p.status==="completed").length;
 const pending=rows.reduce((n,p)=>n+(p.project_deliverables??[]).filter(d=>d.status!=="delivered").length,0);
 return <main className="projects-shell">
  <header className="projects-top"><Link href="/dashboard" className="projects-brand"><span className="brand-symbol" aria-hidden="true"><i/><b/><em/></span>+VENDAS <small>OS</small></Link><nav><Link href="/dashboard">Visão geral</Link><Link href="/crm">CRM</Link><span>Projectos</span></nav></header>
  <section className="projects-content">
   <div className="projects-heading"><div><p className="projects-eyebrow">OPERAÇÕES / ENTREGA</p><h1>Projectos<span>.</span></h1><p>Acompanha serviços contratados, prazos e entregáveis da equipa.</p></div><Link href="/crm" className="projects-back">← CRM</Link></div>
   {params.success&&<p className="projects-alert success">{params.success==="created"?"Projecto criado. Adiciona agora os seus entregáveis.":"Entregável adicionado ao projecto."}</p>}
   {params.error&&<p className="projects-alert error">{params.error==="permission"?"O teu perfil não tem permissão para gerir projectos.":params.error==="relation"?"O contacto ou oportunidade seleccionado não pertence a esta organização.":params.error==="validation"?"Verifica os campos e as datas introduzidas.":"Não foi possível guardar. Confirma os dados e tenta novamente."}</p>}
   <div className="projects-stats"><article><small>Total de projectos</small><b>{rows.length}</b></article><article><small>Em execução</small><b>{active}</b></article><article><small>Entregáveis pendentes</small><b>{pending}</b></article><article><small>Concluídos</small><b>{complete}</b></article></div>
   {canManage&&<section className="projects-panel"><div className="projects-panel-head"><div><h2>Novo projecto</h2><p>Regista um serviço depois de confirmado com o cliente.</p></div></div>
    <form action={createProject} className="projects-form">
     <label>Nome do projecto *<input name="title" required minLength={2} maxLength={160} placeholder="Ex.: Website institucional — Cliente X"/></label>
     <label>Serviço *<select name="service" required defaultValue=""><option value="" disabled>Selecciona o serviço</option><option>Web Studio</option><option>Branding & Creative Studio</option><option>Marketing</option><option>CRM Solutions</option><option>Business Intelligence</option><option>Outro</option></select></label>
     <label>Cliente<select name="contact_id" defaultValue=""><option value="">Sem contacto associado</option>{(contacts??[]).map(c=><option key={c.id} value={c.id}>{c.first_name} {c.last_name??""}{c.company?" — "+c.company:""}</option>)}</select></label>
     <label>Oportunidade<select name="deal_id" defaultValue=""><option value="">Sem oportunidade associada</option>{(deals??[]).map(d=><option key={d.id} value={d.id}>{d.title} · {Number(d.amount).toLocaleString("pt-PT")} {d.currency}</option>)}</select></label>
     <label>Data de início<input type="date" name="start_date"/></label>
     <label>Prazo previsto<input type="date" name="due_date"/></label>
     <label className="projects-wide">Notas e condições<textarea name="notes" rows={3} maxLength={3000} placeholder="Contexto, objectivos, requisitos e observações internas."/></label>
     <button type="submit">＋ Criar projecto</button>
    </form>
   </section>}
   <div className="projects-list-head"><div><h2>Carteira de projectos</h2><p>{rows.length} registos · dados da organização</p></div></div>
   {rows.length? <div className="projects-list">{rows.map(p=>{const ds=p.project_deliverables??[];const done=ds.filter(d=>d.status==="delivered").length;const contact=Array.isArray(p.contacts)?p.contacts[0]:p.contacts;const deal=Array.isArray(p.deals)?p.deals[0]:p.deals;const contract=contractByProject.get(p.id);return <article className="project-card" key={p.id}>
    <div className="project-card-top"><div><span className={"project-status status-"+p.status}>{projectStatus[p.status]??p.status}</span><h3>{p.title}</h3><p>{p.service}{contact?" · "+contact.first_name+" "+(contact.last_name??""):""}{deal?" · "+deal.title:""}</p></div>
    {canManage&&<form action={updateProjectStatus} className="project-status-form"><input type="hidden" name="id" value={p.id}/><select name="status" defaultValue={p.status}>{Object.entries(projectStatus).map(([v,l])=><option key={v} value={v}>{l}</option>)}</select><button type="submit">Actualizar</button></form>}
    </div>
    <div className="project-meta"><span>Início: {dateLabel(p.start_date)}</span><span>Prazo: {dateLabel(p.due_date)}</span><span>{done}/{ds.length} entregáveis concluídos</span></div>
    {contract&&<section className="project-contract"><div><small>CONTRATO ASSOCIADO</small><b>{money(Number(contract.amount),contract.currency)}</b><span>{contract.title} · Prazo acordado: {contract.delivery_deadline}</span></div><details><summary>Ver escopo contratado</summary><p>{contract.scope}</p></details></section>}
    {ds.length>0&&<div className="project-progress"><span style={{width:(Math.round(done/ds.length*100))+"%"}}/></div>}
    {p.notes&&<p className="project-notes">{p.notes}</p>}
    <div className="deliverables-head"><b>Entregáveis</b><small>{ds.length} itens</small></div>
    {ds.length?<div className="deliverables-list">{ds.map(d=><div className="deliverable-row" key={d.id}><div><b>{d.title}</b>{d.description&&<small>{d.description}</small>}<small>{dateLabel(d.due_date)}</small></div>{canManage?<form action={updateDeliverableStatus}><input type="hidden" name="id" value={d.id}/><select name="status" defaultValue={d.status}>{Object.entries(deliverableStatus).map(([v,l])=><option key={v} value={v}>{l}</option>)}</select><button type="submit">Guardar</button></form>:<span>{deliverableStatus[d.status]??d.status}</span>}</div>)}</div>:<p className="deliverables-empty">Ainda não existem entregáveis definidos.</p>}
    {canManage&&<form action={createDeliverable} className="deliverable-add"><input type="hidden" name="project_id" value={p.id}/><label>Novo entregável<input name="title" required minLength={2} maxLength={160} placeholder="Ex.: Design da homepage"/></label><label>Prazo<input type="date" name="due_date"/></label><label>Descrição<input name="description" maxLength={1000} placeholder="O que será entregue?"/></label><button type="submit">＋ Adicionar</button></form>}
   </article>})}</div>:<div className="projects-empty"><span>▤</span><b>Ainda não existem projectos.</b><p>Cria o primeiro projecto para acompanhar a execução dos serviços vendidos.</p></div>}
  </section>
 </main>;
}
