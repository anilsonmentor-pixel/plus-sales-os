import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createProposal, updateProposalStatus } from "./actions";
import "../servicos.css";
import "./proposta.css";
import WorkspaceShell from "@/app/components/workspace-shell";
const money=(amount:number,currency:string)=>new Intl.NumberFormat("pt-PT",{style:"currency",currency:currency==="AOA"?"AOA":currency,maximumFractionDigits:0}).format(amount);
const statusLabel:Record<string,string>={draft:"Rascunho",sent:"Enviada",accepted:"Aceite",rejected:"Recusada",expired:"Expirada"};
export default async function ProposalPage({searchParams}:{searchParams:Promise<{success?:string;error?:string}>}){
 const params=await searchParams,supabase=await createClient(),{data:{user}}=await supabase.auth.getUser();
 if(!user) redirect("/login");
 const {data:membership}=await supabase.from("organization_members").select("organization_id,role,organizations(name)").eq("user_id",user.id).limit(1).maybeSingle();
 if(!membership) redirect("/onboarding");
 const [{data:proposals},{data:contacts},{data:deals}]=await Promise.all([
  supabase.from("proposals").select("id,title,client_name,client_contact,service,amount,currency,scope,delivery_deadline,validity_date,status,created_at,project_id,contacts(first_name,last_name)").eq("organization_id",membership.organization_id).order("created_at",{ascending:false}).limit(100),
  supabase.from("contacts").select("id,first_name,last_name,company").eq("organization_id",membership.organization_id).order("created_at",{ascending:false}).limit(200),
  supabase.from("deals").select("id,title").eq("organization_id",membership.organization_id).order("created_at",{ascending:false}).limit(100)
 ]);
 const org=Array.isArray(membership.organizations)?membership.organizations[0]:membership.organizations;
 const displayName=user.user_metadata?.full_name??user.email??"Utilizador";
 const canManage=["owner","admin","manager","sales"].includes(membership.role),rows=proposals??[];
 return <WorkspaceShell organizationName={org?.name??"Minha empresa"} displayName={displayName} role={membership.role}>
 <div className="sales-services"><section className="ss-content"><p className="ss-kicker">GESTÃO COMERCIAL / DOCUMENTOS</p><h1>Propostas<span>.</span></h1><p>Cria, guarda e acompanha propostas. Quando uma proposta é aceite, o sistema cria o projecto e mantém a ligação financeira.</p>
 {params.success&&<p className="ss-feedback">{params.success==="accepted"?"Proposta aceite. O projecto foi criado e associado.":"Proposta guardada/actualizada."}</p>}
 {params.error&&<p className="ss-feedback error">{params.error==="relation"?"O contacto ou negócio escolhido não pertence à organização.":params.error==="accepted"?"Uma proposta aceite não pode ser reaberta nesta versão.":params.error==="project"?"Não foi possível criar o projecto associado.":params.error==="missing"?"Proposta não encontrada.":params.error==="permission"?"Só a gestão pode confirmar a aceitação e criar o projecto.":"Não foi possível guardar. Verifica os campos e permissões."}</p>}
 {canManage&&<section className="ss-proposal-form-panel"><h2>Nova proposta</h2><form action={createProposal} className="ss-form ss-grid">
 <label>Título da proposta *<input name="title" required minLength={2} maxLength={160} placeholder="Ex.: Implementação do CRM"/></label>
 <label>Cliente / empresa *<input name="client_name" required minLength={2} maxLength={160}/></label>
 <label>Contacto no CRM<select name="contact_id" defaultValue=""><option value="">Sem contacto associado</option>{(contacts??[]).map(c=><option key={c.id} value={c.id}>{c.first_name} {c.last_name??""}{c.company?" — "+c.company:""}</option>)}</select></label>
 <label>Contacto directo<input name="client_contact" maxLength={160} placeholder="Email ou telefone (opcional)"/></label>
 <label>Oportunidade associada<select name="deal_id" defaultValue=""><option value="">Sem oportunidade</option>{(deals??[]).map(d=><option key={d.id} value={d.id}>{d.title}</option>)}</select></label>
 <label>Serviço *<select name="service" required defaultValue="Web Studio"><option>Implementação +VENDAS OS</option><option>CRM e gestão comercial</option><option>Marketing e calendário editorial</option><option>Projectos e entregáveis</option><option>Relatórios e indicadores</option><option>Formação e onboarding</option><option>Outro</option></select></label>
 <label>Valor proposto *<input name="amount" type="number" min="1" step="0.01" required/></label>
 <label>Moeda<select name="currency" defaultValue="AOA"><option value="AOA">Kz (AOA)</option><option value="USD">USD</option><option value="EUR">EUR</option></select></label>
 <label>Prazo de entrega *<input name="delivery_deadline" required maxLength={160} placeholder="Ex.: 15 dias úteis após aprovação"/></label>
 <label>Validade da proposta<input name="validity_date" type="date"/></label>
 <label className="ss-wide">Âmbito e entregáveis *<textarea name="scope" required minLength={2} maxLength={10000} rows={5} placeholder="Descreve o que está incluído, limites e entregáveis."/></label>
 <button className="ss-button" type="submit">＋ Guardar proposta</button>
 </form></section>}
 <div className="ss-proposal-list-head"><h2>Arquivo de propostas</h2><span>{rows.length} registos</span></div>
 {rows.length?<div className="ss-saved-proposals">{rows.map(p=>{const contact=Array.isArray(p.contacts)?p.contacts[0]:p.contacts;return <article className="ss-saved-card" key={p.id}>
 <div className="ss-saved-top"><div><span className={"ss-status ss-"+p.status}>{statusLabel[p.status]??p.status}</span><h3>{p.title}</h3><p>{p.client_name} · {p.service}</p></div><strong>{money(Number(p.amount),p.currency)}</strong></div>
 <div className="ss-saved-meta"><span>Criada: {new Date(p.created_at).toLocaleDateString("pt-PT")}</span><span>Prazo: {p.delivery_deadline}</span><span>Validade: {p.validity_date?new Date(p.validity_date+"T12:00:00").toLocaleDateString("pt-PT"):"Não definida"}</span></div>
 <details><summary>Ver âmbito e detalhes</summary><p className="ss-scope">{p.scope}</p><p>{contact?"Contacto CRM: "+contact.first_name+" "+(contact.last_name??""):(p.client_contact??"Sem contacto associado")}</p></details>
 {p.project_id&&<p className="ss-linked-project">Projecto criado e associado: <Link href="/projects">Abrir carteira de projectos ↗</Link></p>}
 {canManage&&p.status!=="accepted"&&p.status!=="rejected"&&p.status!=="expired"&&<form action={updateProposalStatus} className="ss-status-actions"><input type="hidden" name="id" value={p.id}/><button name="status" value="sent" type="submit">Marcar como enviada</button><button name="status" value="accepted" type="submit">Confirmar aceitação + criar projecto</button><button name="status" value="rejected" type="submit">Marcar recusada</button></form>}
 </article>})}</div>:<div className="ss-empty"><b>Ainda não existem propostas guardadas.</b><p>Cria a primeira proposta no formulário acima.</p></div>}
 </section></div></WorkspaceShell>;
}