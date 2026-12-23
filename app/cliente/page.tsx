import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

const money=(amount:number,currency:string)=>new Intl.NumberFormat("pt-PT",{style:"currency",currency:currency==="AOA"?"AOA":currency,maximumFractionDigits:0}).format(amount);

export default async function ClientPortalPage(){
 const supabase=await createClient();
 const {data:{user}}=await supabase.auth.getUser();
 if(!user) redirect("/login");
 const email=user.email?.toLowerCase();
 if(!email) redirect("/cliente/aguarda");
 const {data:contact}=await supabase.from("contacts").select("id,first_name,last_name,company,email").ilike("email",email).maybeSingle();
 if(!contact) redirect("/cliente/aguarda");
 const [{data:proposals},{data:projects},{data:payments}]=await Promise.all([
  supabase.from("proposals").select("id,title,service,amount,currency,status,scope,delivery_deadline,created_at").eq("contact_id",contact.id).order("created_at",{ascending:false}),
  supabase.from("projects").select("id,title,service,status,start_date,due_date,notes").eq("contact_id",contact.id).order("created_at",{ascending:false}),
  supabase.from("payments").select("id,amount,currency,method,status,reference,created_at").eq("contact_id",contact.id).order("created_at",{ascending:false}),
 ]);
 const projectIds=(projects??[]).map(p=>p.id);
 const {data:deliverables}=projectIds.length?await supabase.from("project_deliverables").select("id,project_id,title,description,status,due_date").in("project_id",projectIds):{data:[]};
 const name=[contact.first_name,contact.last_name].filter(Boolean).join(" ");
 return <main className="client-portal"><header><Link href="/" className="client-brand">+VENDAS <small>PORTAL DO CLIENTE</small></Link><div><span>{name}</span><form action="/auth/signout" method="post"><button type="submit">Terminar sessão</button></form></div></header>
 <section className="client-welcome"><p>ÁREA DO CLIENTE</p><h1>Olá, {contact.first_name}.</h1><span>Acompanha aqui os teus serviços, propostas, projectos e pagamentos.</span></section>
 <section className="client-stats"><article><small>Propostas</small><b>{proposals?.length??0}</b></article><article><small>Projectos</small><b>{projects?.length??0}</b></article><article><small>Pagamentos</small><b>{payments?.length??0}</b></article></section>
 <section className="client-section"><h2>As tuas propostas</h2>{proposals?.length?<div className="client-cards">{proposals.map(p=><article key={p.id}><div><span className="client-status">{p.status}</span><h3>{p.title}</h3><small>{p.service}</small></div><b>{money(Number(p.amount),p.currency)}</b><p>{p.scope}</p><small>Prazo: {p.delivery_deadline}</small></article>)}</div>:<p className="client-empty">Ainda não existem propostas associadas à tua conta.</p>}</section>
 <section className="client-section"><h2>Os teus projectos</h2>{projects?.length?<div className="client-cards">{projects.map(p=><article key={p.id}><span className="client-status">{p.status}</span><h3>{p.title}</h3><small>{p.service}</small><p>{p.notes??"A equipa actualizará o progresso neste espaço."}</p><div className="client-deliverables">{(deliverables??[]).filter(d=>d.project_id===p.id).map(d=><div key={d.id}><b>{d.title}</b><span>{d.status}</span></div>)}</div></article>)}</div>:<p className="client-empty">Ainda não existem projectos associados à tua conta.</p>}</section>
 <section className="client-section"><h2>Os teus pagamentos</h2>{payments?.length?<div className="client-table"><table><thead><tr><th>Data</th><th>Valor</th><th>Método</th><th>Estado</th><th>Referência</th></tr></thead><tbody>{payments.map(p=><tr key={p.id}><td>{new Date(p.created_at).toLocaleDateString("pt-PT")}</td><td>{money(Number(p.amount),p.currency)}</td><td>{p.method}</td><td>{p.status}</td><td>{p.reference??"—"}</td></tr>)}</tbody></table></div>:<p className="client-empty">Ainda não existem pagamentos associados à tua conta.</p>}</section>
 <footer>+VENDAS · PORTAL DO CLIENTE <Link href="/solicitar-orcamento">Falar com a equipa ↗</Link></footer></main>;
}
