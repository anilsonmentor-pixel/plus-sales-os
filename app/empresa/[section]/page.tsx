import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import WorkspaceShell from "@/app/components/workspace-shell";
import { createCompanyRecord } from "../actions";
import "../empresa.css";

const money=(amount:number,currency:string)=>new Intl.NumberFormat("pt-PT",{style:"currency",currency,maximumFractionDigits:0}).format(amount);
const labels:Record<string,string>={equipa:"Equipa",reunioes:"Reuniões",financas:"Finanças",previsoes:"Previsões"};
export default async function CompanyModulePage({params,searchParams}:{params:Promise<{section:string}>;searchParams:Promise<{success?:string;error?:string}>}) {
  const {section}=await params, query=await searchParams;
  if(!labels[section]) notFound();
  const supabase=await createClient(),{data:{user}}=await supabase.auth.getUser();
  if(!user) redirect("/login");
  const {data:membership}=await supabase.from("organization_members").select("organization_id,role,organizations(name)").eq("user_id",user.id).limit(1).maybeSingle();
  if(!membership) redirect("/onboarding");
  const org=Array.isArray(membership.organizations)?membership.organizations[0]:membership.organizations;
  const orgId=membership.organization_id, canManage=["owner","admin","manager"].includes(membership.role);
  const [departments,employees,meetings,cashflow,forecasts]=await Promise.all([
    supabase.from("departments").select("id,name").eq("organization_id",orgId).eq("is_active",true).order("name"),
    supabase.from("employees").select("id,full_name,email,job_title,status,employment_type,departments(name)").eq("organization_id",orgId).order("full_name"),
    supabase.from("meetings").select("id,title,starts_at,ends_at,meeting_type,status,agenda,meeting_url").eq("organization_id",orgId).order("starts_at",{ascending:false}).limit(50),
    supabase.from("cashflow_entries").select("id,direction,amount,currency,category,description,entry_date,status").eq("organization_id",orgId).order("entry_date",{ascending:false}).limit(100),
    supabase.from("financial_forecasts").select("id,period_start,scenario,currency,expected_inflow,expected_outflow,assumptions").eq("organization_id",orgId).order("period_start",{ascending:false}).limit(100)
  ]);
  const activeError=({equipa:employees.error,reunioes:meetings.error,financas:cashflow.error,previsoes:forecasts.error} as Record<string,unknown>)[section];
  const dataReady=!activeError;
  const displayName=user.user_metadata?.full_name??user.email??"Utilizador";
  const errorText=query.error==="validation"?"Verifica os campos e os valores introduzidos.":query.error==="permission"?"A tua função não permite gerir este módulo.":query.error==="save"?"Não foi possível guardar. Confirma se a migração foi aplicada no ambiente de desenvolvimento.":null;
  return <WorkspaceShell organizationName={org?.name??"Minha empresa"} displayName={displayName} role={membership.role}>
    <div className="company-page">
      <div className="company-heading"><div><p className="eyebrow">GESTÃO DA EMPRESA</p><h1>{labels[section]}<span>.</span></h1><p>Registos privados de {org?.name??"a tua empresa"}.</p></div><Link className="company-secondary" href="/empresa">← Visão geral</Link></div>
      {query.success&&<div className="company-feedback success">Registo criado com sucesso.</div>}
      {errorText&&<div className="company-feedback error">{errorText}</div>}
      {!dataReady&&<div className="company-setup-alert"><b>Módulo ainda não disponível na base de dados.</b><p>A interface está preparada, mas a migração precisa de ser aplicada e testada no Supabase antes de guardar registos.</p></div>}

      {section==="equipa"&&<>
        {canManage&&<section className="company-panel company-form-panel"><div className="company-panel-head"><div><h2>Novo colaborador</h2><p>Directório interno. O registo não envia convite nem cria uma conta de acesso.</p></div></div>
          <form action={createCompanyRecord} className="company-form"><input type="hidden" name="kind" value="employee"/><label>Nome completo<input name="full_name" required minLength={2} maxLength={140} placeholder="Nome do colaborador"/></label><label>Email (opcional)<input type="email" name="email" placeholder="nome@empresa.com"/></label><label>Cargo<input name="job_title" maxLength={100} placeholder="Ex.: Gestor de operações"/></label><label>Departamento<select name="department_id" defaultValue=""><option value="">Sem departamento</option>{(departments.data??[]).map(d=><option value={d.id} key={d.id}>{d.name}</option>)}</select></label><label>Vínculo<select name="employment_type" defaultValue="collaborator"><option value="collaborator">Colaborador</option><option value="employee">Funcionário</option><option value="contractor">Prestador de serviços</option><option value="intern">Estagiário</option></select></label><button disabled={!dataReady}>Registar colaborador ↗</button></form>
        </section>}
        <section className="company-panel"><div className="company-panel-head"><div><h2>Directório da equipa</h2><p>{employees.data?.length??0} registos</p></div></div>
          {employees.data?.length?<div className="company-table-wrap"><table className="company-table"><thead><tr><th>Colaborador</th><th>Cargo</th><th>Departamento</th><th>Vínculo</th><th>Estado</th></tr></thead><tbody>{employees.data.map(e=>{const d=Array.isArray(e.departments)?e.departments[0]:e.departments;return <tr key={e.id}><td><b>{e.full_name}</b><small>{e.email??"Sem email"}</small></td><td>{e.job_title??"—"}</td><td>{d?.name??"—"}</td><td>{({collaborator:"Colaborador",employee:"Funcionário",contractor:"Prestador",intern:"Estagiário"} as Record<string,string>)[e.employment_type]??e.employment_type}</td><td><span className="company-state">{e.status==="active"?"Activo":e.status}</span></td></tr>})}</tbody></table></div>:<div className="company-empty">Ainda não há colaboradores. Regista a primeira pessoa da equipa acima.</div>}
        </section>
      </>}

      {section==="reunioes"&&<>
        {canManage&&<section className="company-panel company-form-panel"><div className="company-panel-head"><div><h2>Agendar reunião</h2><p>Define a hora, a agenda e o link externo da chamada.</p></div></div>
          <form action={createCompanyRecord} className="company-form"><input type="hidden" name="kind" value="meeting"/><label>Título<input name="title" required minLength={2} maxLength={180} placeholder="Ex.: Reunião semanal da equipa"/></label><label>Tipo<select name="meeting_type"><option value="team">Equipa</option><option value="department">Departamento</option><option value="one_to_one">Individual</option><option value="client">Cliente</option><option value="other">Outro</option></select></label><label>Início<input type="datetime-local" name="starts_at" required/></label><label>Fim<input type="datetime-local" name="ends_at" required/></label><label>Link da reunião (opcional)<input type="url" name="meeting_url" placeholder="https://..."/></label><label className="company-wide">Agenda<textarea name="agenda" rows={3} maxLength={8000} placeholder="Pontos a discutir e decisões esperadas"/></label><button disabled={!dataReady}>Guardar reunião ↗</button></form>
        </section>}
        <section className="company-panel"><div className="company-panel-head"><div><h2>Agenda da empresa</h2><p>Reuniões agendadas e histórico recente.</p></div></div>
          {meetings.data?.length?<div className="company-list">{meetings.data.map(m=><article key={m.id}><div><b>{m.title}</b><small>{new Date(m.starts_at).toLocaleString("pt-PT",{dateStyle:"medium",timeStyle:"short"})} — {new Date(m.ends_at).toLocaleTimeString("pt-PT",{hour:"2-digit",minute:"2-digit"})}</small>{m.agenda&&<p>{m.agenda}</p>}</div><span className="company-state">{m.status==="scheduled"?"Agendada":m.status}</span></article>)}</div>:<div className="company-empty">Ainda não há reuniões agendadas.</div>}
        </section>
      </>}

      {section==="financas"&&<>
        {canManage&&<section className="company-panel company-form-panel"><div className="company-panel-head"><div><h2>Novo movimento de caixa</h2><p>Regista entradas e saídas. Movimentos registados não são apagados silenciosamente.</p></div></div>
          <form action={createCompanyRecord} className="company-form"><input type="hidden" name="kind" value="cashflow"/><label>Tipo<select name="direction"><option value="inflow">Entrada</option><option value="outflow">Saída</option></select></label><label>Montante<input type="number" name="amount" min="0.01" step="0.01" required/></label><label>Moeda<select name="currency"><option value="AOA">AOA — Kwanza</option><option value="USD">USD</option><option value="EUR">EUR</option></select></label><label>Categoria<input name="category" required minLength={2} maxLength={80} placeholder="Ex.: Vendas, salários, renda"/></label><label>Data<input type="date" name="entry_date" required defaultValue={new Date().toISOString().slice(0,10)}/></label><label>Descrição (opcional)<input name="description" maxLength={1000}/></label><button disabled={!dataReady}>Registar movimento ↗</button></form>
        </section>}
        <section className="company-panel"><div className="company-panel-head"><div><h2>Livro de caixa</h2><p>Últimos 100 movimentos registados.</p></div></div>
          {cashflow.data?.length?<div className="company-table-wrap"><table className="company-table"><thead><tr><th>Data</th><th>Movimento</th><th>Categoria</th><th>Descrição</th><th>Valor</th></tr></thead><tbody>{cashflow.data.map(row=><tr key={row.id}><td>{new Date(row.entry_date+"T00:00:00").toLocaleDateString("pt-PT")}</td><td>{row.direction==="inflow"?"Entrada":"Saída"}</td><td>{row.category}</td><td>{row.description??"—"}</td><td className={row.direction==="inflow"?"company-inflow":"company-outflow"}>{row.direction==="inflow"?"+":"−"} {money(Number(row.amount),row.currency)}</td></tr>)}</tbody></table></div>:<div className="company-empty">Sem movimentos financeiros registados.</div>}
          <p className="company-disclaimer">Este é um registo operacional de caixa, não um sistema de contabilidade certificada. Não combina moedas diferentes.</p>
        </section>
      </>}

      {section==="previsoes"&&<>
        {canManage&&<section className="company-panel company-form-panel"><div className="company-panel-head"><div><h2>Nova previsão mensal</h2><p>Define um cenário e regista as premissas utilizadas.</p></div></div>
          <form action={createCompanyRecord} className="company-form"><input type="hidden" name="kind" value="forecast"/><label>Mês<input type="month" name="period_start" required/></label><label>Cenário<select name="scenario"><option value="base">Base</option><option value="conservative">Conservador</option><option value="optimistic">Optimista</option></select></label><label>Moeda<select name="currency"><option value="AOA">AOA — Kwanza</option><option value="USD">USD</option><option value="EUR">EUR</option></select></label><label>Entradas esperadas<input type="number" name="expected_inflow" min="0" step="0.01" defaultValue="0" required/></label><label>Saídas esperadas<input type="number" name="expected_outflow" min="0" step="0.01" defaultValue="0" required/></label><label className="company-wide">Premissas<textarea name="assumptions" rows={3} maxLength={3000} placeholder="Explica de onde vêm as estimativas"/></label><button disabled={!dataReady}>Guardar previsão ↗</button></form>
        </section>}
        <section className="company-panel"><div className="company-panel-head"><div><h2>Cenários registados</h2><p>Estimativas mensais. Não são garantias de receita.</p></div></div>
          {forecasts.data?.length?<div className="company-table-wrap"><table className="company-table"><thead><tr><th>Período</th><th>Cenário</th><th>Entradas</th><th>Saídas</th><th>Saldo previsto</th></tr></thead><tbody>{forecasts.data.map(f=><tr key={f.id}><td>{new Date(f.period_start+"T00:00:00").toLocaleDateString("pt-PT",{month:"long",year:"numeric"})}</td><td>{({base:"Base",conservative:"Conservador",optimistic:"Optimista"} as Record<string,string>)[f.scenario]??f.scenario}</td><td>{money(Number(f.expected_inflow),f.currency)}</td><td>{money(Number(f.expected_outflow),f.currency)}</td><td><b>{money(Number(f.expected_inflow)-Number(f.expected_outflow),f.currency)}</b></td></tr>)}</tbody></table></div>:<div className="company-empty">Ainda não foram registadas previsões.</div>}
        </section>
      </>}
      <div className="company-bottom-links"><Link href="/empresa">← Visão geral</Link><Link href="/reports">Relatórios existentes ↗</Link></div>
    </div>
  </WorkspaceShell>;
}
