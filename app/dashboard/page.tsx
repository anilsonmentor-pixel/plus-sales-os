import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import WorkspaceShell from "@/app/components/workspace-shell";

export default async function Home() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: membership, error: memberError } = await supabase
    .from("organization_members")
    .select("organization_id, role, organizations(name)")
    .eq("user_id", user.id)
    .limit(1)
    .maybeSingle();
  if (memberError) throw new Error("Não foi possível carregar o espaço de trabalho.");
  if (!membership) redirect("/onboarding");
  const org = Array.isArray(membership.organizations) ? membership.organizations[0] : membership.organizations;

  const results = await Promise.all([
    supabase.from("contacts").select("id", { count: "exact", head: true }).eq("organization_id", membership.organization_id),
    supabase.from("contacts").select("id", { count: "exact", head: true }).eq("organization_id", membership.organization_id).eq("status", "lead"),
    supabase.from("deals").select("id,title,amount,currency,stage").eq("organization_id", membership.organization_id).order("created_at", { ascending: false }).limit(5),
    supabase.from("payments").select("amount,currency").eq("organization_id", membership.organization_id).eq("status", "confirmed"),
    supabase.from("tasks").select("id,title,due_at,status").eq("organization_id", membership.organization_id).neq("status", "done").order("due_at", { ascending: true }).limit(5),
    supabase.from("deals").select("id", { count: "exact", head: true }).eq("organization_id", membership.organization_id).neq("stage", "won").neq("stage", "lost"),
  ]);

  if (results.some(result => result.error)) throw new Error("Não foi possível carregar os indicadores. Tenta novamente.");
  const [{ count: contactCount }, { count: leadCount }, { data: deals }, { data: payments }, { data: tasks }, { count: openDealCount }] = results;
  const dealRows = deals ?? [];
  const paymentTotals = (payments ?? []).reduce<Record<string, number>>((totals, payment) => {
    const currency = payment.currency ?? "AOA";
    totals[currency] = (totals[currency] ?? 0) + Number(payment.amount);
    return totals;
  }, {});
  const paymentSummary = ["AOA", "USD", "EUR"]
    .filter(currency => paymentTotals[currency] > 0)
    .map(currency => new Intl.NumberFormat("pt-PT", { style: "currency", currency, maximumFractionDigits: 0 }).format(paymentTotals[currency]))
    .join(" · ") || "0 AOA";
  const displayName = user.user_metadata?.full_name ?? user.email ?? "Utilizador";
  const dateLabel = new Intl.DateTimeFormat("pt-PT", { weekday: "long", day: "numeric", month: "long" }).format(new Date());

  return <WorkspaceShell organizationName={org?.name ?? "Minha empresa"} displayName={displayName} role={membership.role}>

    <div className="content"><div style={{display:"flex",gap:12,flexWrap:"wrap",marginBottom:20}}>{[["growth","Crescimento comercial"],["idea","Ideias de negócio"],["business","Planeamento empresarial"]].map(([file,label])=><img key={file} src={"/illustrations/"+file+".webp"} alt={label} style={{width:160,height:95,objectFit:"cover",borderRadius:12}}/>)}</div><div className="welcome"><div><p className="eyebrow">{dateLabel.toLocaleUpperCase("pt-PT")}</p><h1>Visão geral<span>.</span></h1><p className="sub">Acompanha o crescimento do teu negócio num só lugar.</p></div><Link className="primary action-link" href="/crm">＋ Gerir CRM</Link></div>
      <div className="notice"><span>✦</span><div><b>Bem-vindo ao teu espaço {org?.name ?? ""}.</b><p>Os indicadores abaixo são calculados a partir dos dados registados no teu CRM.</p></div><span className="notice-tag">DADOS REAIS</span></div>
      <div id="reports" className="section-head"><div><h2>Indicadores principais</h2><p>Resumo do desempenho comercial</p></div></div>
      <div className="metrics">
        <article className="metric"><div className="metric-top"><span>Leads</span><span className="metric-icon">↗</span></div><strong>{leadCount ?? 0}</strong><small>Contactos em fase de lead</small></article>
        <article className="metric"><div className="metric-top"><span>Contactos</span><span className="metric-icon">♙</span></div><strong>{contactCount ?? 0}</strong><small>Registos na base de clientes</small></article>
        <article className="metric"><div className="metric-top"><span>Oportunidades abertas</span><span className="metric-icon">◫</span></div><strong>{openDealCount ?? 0}</strong><small>Oportunidades em curso</small></article>
        <article className="metric"><div className="metric-top"><span>Receita confirmada</span><span className="metric-icon">Kz</span></div><strong className="metric-money">{paymentSummary}</strong><small>Pagamentos confirmados</small></article>
      </div>
      <div className="lower"><article className="panel pipeline"><div className="panel-head"><div><h2>Pipeline de vendas</h2><p>Oportunidades recentes</p></div><Link href="/crm">Abrir CRM ↗</Link></div>{dealRows.length ? <div className="dash-deals">{dealRows.map(d=><div className="dash-deal" key={d.id}><div><b>{d.title}</b><small>{({new:"Novo",qualified:"Qualificado",proposal:"Proposta",negotiation:"Negociação",won:"Ganho",lost:"Perdido"} as Record<string,string>)[d.stage] ?? d.stage}</small></div><strong>{new Intl.NumberFormat("pt-PT",{style:"currency",currency:d.currency==="AOA"?"AOA":d.currency,maximumFractionDigits:0}).format(Number(d.amount))}</strong></div>)}</div>:<div className="empty"><div className="empty-icon">◫</div><b>Ainda não existem oportunidades</b><p>Adiciona o primeiro negócio para acompanhares o pipeline.</p><Link className="outline action-link" href="/crm">＋ Adicionar oportunidade</Link></div>}</article><article className="panel tasks"><div className="panel-head"><div><h2>Próximas tarefas</h2><p>O que precisa da tua atenção</p></div><Link href="/crm">Ver CRM ↗</Link></div>{tasks?.length ? <div className="dash-tasks">{tasks.map(t=><div className="dash-task" key={t.id}><span className="task-dot"/><div><b>{t.title}</b><small>{t.due_at ? new Date(t.due_at).toLocaleString("pt-PT") : "Sem data definida"}</small></div></div>)}</div>:<div className="task-empty"><span>✓</span><p>Sem tarefas pendentes.</p></div>}<Link className="outline full action-link" href="/crm">Abrir gestão comercial</Link></article></div>
      <footer>+VENDAS OS <span>CRM · VENDAS · OPERAÇÕES</span><span>Versão 0.3.0 · Workspace activo</span></footer>
    </div></WorkspaceShell>;
}
