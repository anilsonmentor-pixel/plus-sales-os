import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createProject, createDeliverable, updateProjectStatus, updateDeliverableStatus, createProjectExpense, voidProjectExpense } from "./actions";
import "./projects.css";
import WorkspaceShell from "@/app/components/workspace-shell";

const projectStatus:Record<string,string>={planning:"Planeamento",active:"Em execução",on_hold:"Em pausa",completed:"Concluído",cancelled:"Cancelado"};
const deliverableStatus:Record<string,string>={pending:"Por iniciar",in_progress:"Em execução",review:"Em revisão",delivered:"Entregue"};
const dateLabel=(date:string|null)=>date?new Date(date+"T12:00:00").toLocaleDateString("pt-PT"):"Sem prazo";
const money=(amount:number,currency:string)=>new Intl.NumberFormat("pt-PT",{style:"currency",currency,maximumFractionDigits:2}).format(amount);
const expenseStatusLabel=(status:string)=>status==="voided"?"Anulado":"Registado";

export default async function ProjectsPage({searchParams}:{searchParams:Promise<{success?:string;error?:string}>}){
 const params=await searchParams;
 const supabase=await createClient();
 const {data:{user}}=await supabase.auth.getUser();
 if(!user) redirect("/login");
 const {data:membership}=await supabase.from("organization_members").select("organization_id,role,organizations(name)").eq("user_id",user.id).limit(1).maybeSingle();
 if(!membership) redirect("/onboarding");
 const org=Array.isArray(membership.organizations)?membership.organizations[0]:membership.organizations;
 const displayName=user.user_metadata?.full_name??user.email??"Utilizador";
 const orgId=membership.organization_id;
 const canManage=["owner","admin","manager"].includes(membership.role);
 const canVoid=["owner","admin"].includes(membership.role);
 const [{data:projects},{data:contacts},{data:deals},{data:proposals},{data:payments}]=await Promise.all([
  supabase.from("projects").select("id,title,service,status,start_date,due_date,notes,proposal_id,created_at,contacts(first_name,last_name),deals(title),project_deliverables(id,title,description,status,due_date),project_expenses(id,amount,currency,category,description,spent_on,status,created_at,void_reason)").eq("organization_id",orgId).order("updated_at",{ascending:false}).limit(100),
  supabase.from("contacts").select("id,first_name,last_name,company").eq("organization_id",orgId).order("created_at",{ascending:false}).limit(100),
  supabase.from("deals").select("id,title,amount,currency").eq("organization_id",orgId).order("created_at",{ascending:false}).limit(100),
  supabase.from("proposals").select("id,title,amount,currency,delivery_deadline,scope,status").eq("organization_id",orgId).eq("status","accepted").limit(200),
  supabase.from("payments").select("id,amount,currency,status,proposal_id").eq("organization_id",orgId).eq("status","confirmed").limit(500)
 ]);
 const rows=projects??[];
 const proposalById=new Map((proposals??[]).map(p=>[p.id,p]));
 const paymentRows=payments??[];
 const active=rows.filter(p=>p.status==="active").length;
 const complete=rows.filter(p=>p.status==="completed").length;
 const pending=rows.reduce((n,p)=>n+(p.project_deliverables??[]).filter(d=>d.status!=="delivered").length,0);
 const allExpenses=rows.reduce((n,p)=>n+(p.project_expenses??[]).filter(e=>e.status==="recorded").length,0);
 return <WorkspaceShell organizationName={org?.name??"Minha empresa"} displayName={displayName} role={membership.role}>
  <div className="projects-shell"><section className="projects-content">
   <div className="projects-heading"><div><p className="projects-eyebrow">OPERAÇÕES / ENTREGA</p><h1>Projectos<span>.</span></h1><p>Acompanha contratos, execução, custos e rentabilidade por cliente.</p></div><Link href="/finance" className="projects-back">Financeiro →</Link></div>
   {params.success&&<p className="projects-alert success">{params.success==="created"?"Projecto criado. Adiciona agora os seus entregáveis.":params.success==="expense"?"Despesa registada e associada ao projecto.":"Operação concluída."}</p>}
   {params.error&&<p className="projects-alert error">{params.error==="permission"?"O teu perfil não tem permissão para gerir projectos.":params.error==="relation"?"O contacto, oportunidade ou projecto seleccionado não pertence a esta organização.":params.error==="expense_permission"?"Só o proprietário ou administrador pode anular uma despesa.":params.error==="expense_validation"?"Verifica o valor, a moeda, a categoria e os restantes campos da despesa.":params.error==="expense_save"?"Não foi possível guardar a despesa. Confirma as permissões e tenta novamente.":params.error==="validation"?"Verifica os campos e as datas introduzidas.":"Não foi possível guardar. Confirma os dados e tenta novamente."}</p>}
   <div className="projects-stats"><article><small>Total de projectos</small><b>{rows.length}</b></article><article><small>Em execução</small><b>{active}</b></article><article><small>Entregáveis pendentes</small><b>{pending}</b></article><article><small>Despesas activas</small><b>{allExpenses}</b></article></div>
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
   {rows.length? <div className="projects-list">{rows.map(p=>{
    const ds=p.project_deliverables??[];
    const expenses=p.project_expenses??[];
    const activeExpenses=expenses.filter(e=>e.status==="recorded");
    const done=ds.filter(d=>d.status==="delivered").length;
    const contact=Array.isArray(p.contacts)?p.contacts[0]:p.contacts;
    const deal=Array.isArray(p.deals)?p.deals[0]:p.deals;
    const contract=p.proposal_id?proposalById.get(p.proposal_id):undefined;
    const projectPayments=p.proposal_id?paymentRows.filter(x=>x.proposal_id===p.proposal_id):[];
    const currencies=new Set<string>();
    if(contract)currencies.add(contract.currency);
    for(const payment of projectPayments)currencies.add(payment.currency);
    for(const expense of activeExpenses)currencies.add(expense.currency);
    const financeRows=Array.from(currencies).map(currency=>{
      const hasContract=contract?.currency===currency;
      const contracted=hasContract?Number(contract.amount):null;
      const received=projectPayments.filter(x=>x.currency===currency).reduce((sum,x)=>sum+Number(x.amount),0);
      const cost=activeExpenses.filter(x=>x.currency===currency).reduce((sum,x)=>sum+Number(x.amount),0);
      return {currency,contracted,received,cost,balance:hasContract?Math.max(0,Number(contracted)-received):null,estimatedMargin:hasContract?Number(contracted)-cost:null,cashMargin:received-cost};
    });
    return <article className="project-card" key={p.id}>
     <div className="project-card-top"><div><span className={"project-status status-"+p.status}>{projectStatus[p.status]??p.status}</span><h3>{p.title}</h3><p>{p.service}{contact?" · "+contact.first_name+" "+(contact.last_name??""):""}{deal?" · "+deal.title:""}</p></div>
     {canManage&&<form action={updateProjectStatus} className="project-status-form"><input type="hidden" name="id" value={p.id}/><select name="status" defaultValue={p.status}>{Object.entries(projectStatus).map(([v,l])=><option key={v} value={v}>{l}</option>)}</select><button type="submit">Actualizar</button></form>}
     </div>
     <div className="project-meta"><span>Início: {dateLabel(p.start_date)}</span><span>Prazo: {dateLabel(p.due_date)}</span><span>{done}/{ds.length} entregáveis concluídos</span></div>
     {contract&&<section className="project-contract"><div><small>CONTRATO ASSOCIADO</small><b>{money(Number(contract.amount),contract.currency)}</b><span>{contract.title} · Prazo acordado: {contract.delivery_deadline}</span></div><details><summary>Ver escopo contratado</summary><p>{contract.scope}</p></details></section>}
     {financeRows.length>0&&<section className="project-finance"><div className="project-finance-heading"><b>Rentabilidade · por moeda</b><small>Não converte nem mistura moedas.</small></div><div className="project-finance-grid">{financeRows.map(row=><div className="project-finance-currency" key={row.currency}><strong>{row.currency}</strong><span>Contratado <b>{row.contracted===null?"—":money(row.contracted,row.currency)}</b></span><span>Recebido <b>{money(row.received,row.currency)}</b></span><span>Por receber <b>{row.balance===null?"—":money(row.balance,row.currency)}</b></span><span>Custos registados <b>{money(row.cost,row.currency)}</b></span><span>Margem estimada <b>{row.estimatedMargin===null?"—":money(row.estimatedMargin,row.currency)}</b></span><span>Margem de caixa <b>{money(row.cashMargin,row.currency)}</b></span></div>)}</div></section>}
     {ds.length>0&&<div className="project-progress"><span style={{width:(Math.round(done/ds.length*100))+"%"}}/></div>}
     {p.notes&&<p className="project-notes">{p.notes}</p>}
     <div className="deliverables-head"><b>Entregáveis</b><small>{ds.length} itens</small></div>
     {ds.length?<div className="deliverables-list">{ds.map(d=><div className="deliverable-row" key={d.id}><div><b>{d.title}</b>{d.description&&<small>{d.description}</small>}<small>{dateLabel(d.due_date)}</small></div>{canManage?<form action={updateDeliverableStatus}><input type="hidden" name="id" value={d.id}/><select name="status" defaultValue={d.status}>{Object.entries(deliverableStatus).map(([v,l])=><option key={v} value={v}>{l}</option>)}</select><button type="submit">Guardar</button></form>:<span>{deliverableStatus[d.status]??d.status}</span>}</div>)}</div>:<p className="deliverables-empty">Ainda não existem entregáveis definidos.</p>}
     {canManage&&<form action={createDeliverable} className="deliverable-add"><input type="hidden" name="project_id" value={p.id}/><label>Novo entregável<input name="title" required minLength={2} maxLength={160} placeholder="Ex.: Design da homepage"/></label><label>Prazo<input type="date" name="due_date"/></label><label>Descrição<input name="description" maxLength={1000} placeholder="O que será entregue?"/></label><button type="submit">＋ Adicionar</button></form>}
     <div className="expense-section"><div className="deliverables-head"><b>Custos e despesas</b><small>{activeExpenses.length} activos · {expenses.length-activeExpenses.length} anulados</small></div>
      {expenses.length>0?<div className="expense-list">{expenses.map(e=><div className={"expense-row "+(e.status==="voided"?"expense-voided":"")} key={e.id}><div><b>{e.category} · {money(Number(e.amount),e.currency)}</b><small>{e.description||"Sem descrição"} · {dateLabel(e.spent_on)}</small>{e.status==="voided"&&<small>Anulado: {e.void_reason}</small>}</div><span>{expenseStatusLabel(e.status)}</span>{canVoid&&e.status==="recorded"&&<form action={voidProjectExpense}><input type="hidden" name="id" value={e.id}/><input name="reason" required minLength={3} maxLength={300} placeholder="Motivo da anulação"/><button type="submit">Anular</button></form>}</div>)}</div>:<p className="deliverables-empty">Ainda não existem despesas registadas neste projecto.</p>}
      {canManage&&<form action={createProjectExpense} className="expense-form"><input type="hidden" name="project_id" value={p.id}/><label>Valor *<input name="amount" type="number" min="0.01" step="0.01" required placeholder="0,00"/></label><label>Moeda<select name="currency" defaultValue={contract?.currency??"AOA"}><option value="AOA">AOA · Kz</option><option value="USD">USD</option><option value="EUR">EUR</option></select></label><label>Categoria *<input name="category" required minLength={2} maxLength={60} placeholder="Ex.: Freelancer, software, deslocação"/></label><label>Data<input name="spent_on" type="date"/></label><label className="expense-wide">Descrição<input name="description" maxLength={1000} placeholder="Detalhe do custo (opcional)"/></label><button type="submit">＋ Registar custo</button></form>}
     </div>
    </article>
   })}</div>:<div className="projects-empty"><span>▤</span><b>Ainda não existem projectos.</b><p>Cria o primeiro projecto para acompanhar a execução dos serviços vendidos.</p></div>}
   <p className="finance-note">A margem é uma estimativa baseada no valor do contrato e nas despesas registadas. Não inclui custos que ainda não foram lançados, impostos ou outros encargos. Recebimentos contam apenas quando confirmados; moedas diferentes são apresentadas separadamente.</p>
  </section></div>
 </WorkspaceShell>;
}
