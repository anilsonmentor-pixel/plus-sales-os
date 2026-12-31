import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import WorkspaceShell from "@/app/components/workspace-shell";
import { saveReport } from "@/app/workspace/actions";
import "./reports.css";
const money=(amount:number,currency:string)=>new Intl.NumberFormat("pt-PT",{style:"currency",currency:currency==="AOA"?"AOA":currency,maximumFractionDigits:0}).format(amount);
export default async function ReportsPage({searchParams}:{searchParams:Promise<{saved?:string;error?:string}>}){
 const params=await searchParams;
 const supabase=await createClient();
 const {data:{user}}=await supabase.auth.getUser();
 if(!user) redirect("/login");
 const {data:membership}=await supabase.from("organization_members").select("organization_id,role,organizations(name)").eq("user_id",user.id).limit(1).maybeSingle();
 if(!membership) redirect("/onboarding");
 const org=Array.isArray(membership.organizations)?membership.organizations[0]:membership.organizations;
 const [{count:contacts},{count:leads},{data:deals},{data:payments},{data:tasks},{data:posts},{data:savedReports}]=await Promise.all([
  supabase.from("contacts").select("id",{count:"exact",head:true}).eq("organization_id",membership.organization_id),
  supabase.from("contacts").select("id",{count:"exact",head:true}).eq("organization_id",membership.organization_id).eq("status","lead"),
  supabase.from("deals").select("id,title,amount,currency,stage,created_at").eq("organization_id",membership.organization_id).order("created_at",{ascending:false}).limit(100),
  supabase.from("payments").select("amount,currency,status").eq("organization_id",membership.organization_id).eq("status","confirmed").limit(500),
  supabase.from("tasks").select("id,status").eq("organization_id",membership.organization_id).limit(500),
  supabase.from("marketing_posts").select("id,status").eq("organization_id",membership.organization_id).limit(500),
  supabase.from("saved_reports").select("id,name,report_type,created_at").eq("organization_id",membership.organization_id).order("created_at",{ascending:false}).limit(50)
 ]);
 const rows=deals??[],paymentRows=payments??[],taskRows=tasks??[],postRows=posts??[];
 const open=rows.filter(d=>!["won","lost"].includes(d.stage)).length,won=rows.filter(d=>d.stage==="won").length;
 const totals=paymentRows.reduce<Record<string,number>>((acc,p)=>{const curr=p.currency??"AOA";acc[curr]=(acc[curr]??0)+Number(p.amount);return acc;},{});
 const revenue=Object.entries(totals).map(([curr,value])=>money(value,curr)).join(" · ")||"0 AOA";
 const displayName=user.user_metadata?.full_name??user.email??"Utilizador";
 return <WorkspaceShell organizationName={org?.name??"Minha empresa"} displayName={displayName} role={membership.role}>
  <div className="reports-page">
   <div className="reports-heading"><p className="eyebrow">ANÁLISE DA ORGANIZAÇÃO</p><h1>Relatórios<span>.</span></h1><p>Resumo calculado a partir dos registos actuais do teu espaço de trabalho.</p></div>
   {params.saved&&<p className="crm-alert success">Modelo de relatório guardado.</p>}{params.error&&<p className="crm-alert error">Não foi possível guardar o relatório.</p>}
   <div className="reports-kpis">
    <article><small>Contactos</small><strong>{contacts??0}</strong><span>Registos totais</span></article>
    <article><small>Leads</small><strong>{leads??0}</strong><span>Contactos em captação</span></article>
    <article><small>Oportunidades abertas</small><strong>{open}</strong><span>{won} negócios ganhos</span></article>
    <article><small>Receita confirmada</small><strong className="reports-revenue">{revenue}</strong><span>Pagamentos validados</span></article>
   </div>
   <div className="reports-panels">
    <section className="reports-panel"><div><h2>Pipeline comercial</h2><p>Distribuição das oportunidades registadas.</p></div>
     {rows.length?<div className="reports-stage-list">{[["new","Novas"],["qualified","Qualificadas"],["proposal","Proposta"],["negotiation","Negociação"],["won","Ganhas"],["lost","Perdidas"]].map(([key,label])=>{const n=rows.filter(d=>d.stage===key).length;return <div key={key}><span>{label}</span><b>{n}</b><i><em style={{width:(rows.length?(n/rows.length*100)+"%":"0%")}}/></i></div>})}</div>:<p className="reports-empty">Ainda não existem oportunidades para analisar. <Link href="/crm">Abrir CRM ↗</Link></p>}
    </section>
    <section className="reports-panel"><div><h2>Actividade operacional</h2><p>Estado dos registos de tarefas e marketing.</p></div>
     <div className="reports-activity"><article><span>Tarefas</span><b>{taskRows.length}</b><small>{taskRows.filter(t=>t.status==="done").length} concluídas</small></article><article><span>Conteúdos</span><b>{postRows.length}</b><small>{postRows.filter(p=>p.status==="published").length} marcados como publicados</small></article></div>
     <p className="reports-note">Os conteúdos marcados como publicados são registos manuais; esta plataforma ainda não publica automaticamente nas redes sociais.</p>
    </section>
   </div>
   <section className="reports-panel" style={{marginTop:18}}>
    <div><h2>Relatórios guardados</h2><p>Guarda modelos de consulta por área para voltar a eles mais tarde.</p></div>
    <form action={saveReport} className="crm-form" style={{marginTop:16}}>
     <label>Nome do relatório *<input name="name" required minLength={2} maxLength={120} placeholder="Ex.: Pipeline comercial mensal"/></label>
     <label>Área<select name="report_type"><option value="contacts">Contactos</option><option value="deals">Vendas e oportunidades</option><option value="marketing">Marketing</option><option value="tasks">Tarefas</option><option value="projects">Projectos</option></select></label>
     <button className="primary">Guardar modelo</button>
    </form>
    {(savedReports??[]).length?<div className="reports-stage-list" style={{marginTop:18}}>{(savedReports??[]).map(r=><div key={r.id}><span><b>{r.name}</b><small>{r.report_type} · {new Date(r.created_at).toLocaleDateString("pt-PT")}</small></span><Link href={r.report_type==="contacts"?"/crm":r.report_type==="marketing"?"/workspace/analytics":r.report_type==="projects"?"/projects":r.report_type==="tasks"?"/crm#tasks":"/crm"}>Abrir área ↗</Link></div>)}</div>:<p className="reports-empty">Ainda não existem modelos guardados.</p>}
    <p className="reports-note"><Link href="/api/v1/contacts/export">Exportar contactos em CSV ↗</Link></p>
   </section>
  </div>
 </WorkspaceShell>;
}
