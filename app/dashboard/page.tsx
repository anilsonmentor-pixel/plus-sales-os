import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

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

  const [{ count: contactCount }, { count: leadCount }, { data: deals }, { data: payments }, { data: tasks }, { count: openDealCount }] = await Promise.all([
    supabase.from("contacts").select("id", { count: "exact", head: true }).eq("organization_id", membership.organization_id),
    supabase.from("contacts").select("id", { count: "exact", head: true }).eq("organization_id", membership.organization_id).eq("status", "lead"),
    supabase.from("deals").select("id,title,amount,currency,stage").eq("organization_id", membership.organization_id).order("created_at", { ascending: false }).limit(5),
    supabase.from("payments").select("amount,currency").eq("organization_id", membership.organization_id).eq("status", "confirmed"),
    supabase.from("tasks").select("id,title,due_at,status").eq("organization_id", membership.organization_id).neq("status", "done").order("due_at", { ascending: true }).limit(5),
    supabase.from("deals").select("id", { count: "exact", head: true }).eq("organization_id", membership.organization_id).neq("stage", "won").neq("stage", "lost"),
  ]);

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

  return <main className="shell">
    <aside className="sidebar"><Link className="brand" href="/dashboard"><span className="brand-symbol" aria-hidden="true"><i/><b/><em/></span>+VENDAS<small>OS · WORKSPACE</small></Link><div className="workspace"><span className="avatar">S</span><div><b>{org?.name ?? "Minha empresa"}</b><small>Espaço de trabalho</small></div><span className="chevron">⌄</span></div><p className="nav-label">OPERAÇÃO</p><nav><Link className="active" href="/dashboard"><span className="nav-icon">⌂</span>Visão geral</Link><Link href="/servicos"><span className="nav-icon">✳</span>Serviços</Link><Link href="/solicitar-orcamento" target="_blank"><span className="nav-icon">↗</span>Formulário público</Link><Link href="/crm#inquiries"><span className="nav-icon">✉</span>Pedidos recebidos</Link><Link href="/servicos/novo-contacto"><span className="nav-icon">＋</span>Registar lead</Link><Link href="/crm"><span className="nav-icon">▦</span>CRM &amp; vendas</Link><Link href="/servicos/proposta"><span className="nav-icon">▤</span>Propostas</Link><Link href="/projects"><span className="nav-icon">▣</span>Projectos &amp; entregas</Link><Link href="/marketing"><span className="nav-icon">◷</span>Conteúdos &amp; campanhas</Link><Link href="/crm#payments"><span className="nav-icon">Kz</span>Pagamentos</Link></nav><div className="sidebar-bottom"><div className="help">Precisas de ajuda?<small>Centro de suporte +VENDAS</small></div><div className="profile"><span className="avatar red">S</span><div><b>{displayName}</b><small>{membership.role}</small></div><span>•••</span></div></div></aside>
    <section className="main"><header><div className="crumb">Workspace <span>/</span> Visão geral</div><div className="header-actions"><form action="/auth/signout" method="post"><button type="submit" aria-label="Terminar sessão">Sair</button></form><span className="avatar red">S</span></div></header>
      <div className="content"><div className="welcome"><div><p className="eyebrow">{dateLabel.toLocaleUpperCase("pt-PT")}</p><h1>Visão geral<span>.</span></h1><p className="sub">Acompanha o crescimento do teu negócio num só lugar.</p></div><Link className="primary action-link" href="/crm">＋ Gerir CRM</Link></div>
      <div className="notice"><span>✦</span><div><b>Bem-vindo ao teu espaço {org?.name ?? ""}.</b><p>Os indicadores abaixo são calculados a partir dos dados registados no teu CRM.</p></div><span className="notice-tag">DADOS REAIS</span></div>
      <div className="section-head"><div><h2>Indicadores principais</h2><p>Resumo do desempenho comercial</p></div></div>
      <div className="metrics">
        <article className="metric"><div className="metric-top"><span>Leads</span><span className="metric-icon">↗</span></div><strong>{leadCount ?? 0}</strong><small>Contactos em fase de lead</small></article>
        <article className="metric"><div className="metric-top"><span>Contactos</span><span className="metric-icon">♙</span></div><strong>{contactCount ?? 0}</strong><small>Registos na base de clientes</small></article>
        <article className="metric"><div className="metric-top"><span>Oportunidades abertas</span><span className="metric-icon">◫</span></div><strong>{openDealCount ?? 0}</strong><small>Últimas cinco oportunidades</small></article>
        <article className="metric"><div className="metric-top"><span>Receita confirmada</span><span className="metric-icon">Kz</span></div><strong className="metric-money">{paymentSummary}</strong><small>Pagamentos confirmados</small></article>
      </div>
      <div className="lower"><article className="panel pipeline"><div className="panel-head"><div><h2>Pipeline de vendas</h2><p>Oportunidades recentes</p></div><Link href="/crm">Abrir CRM ↗</Link></div>{dealRows.length ? <div className="dash-deals">{dealRows.map(d=><div className="dash-deal" key={d.id}><div><b>{d.title}</b><small>{({new:"Novo",qualified:"Qualificado",proposal:"Proposta",negotiation:"Negociação",won:"Ganho",lost:"Perdido"} as Record<string,string>)[d.stage] ?? d.stage}</small></div><strong>{new Intl.NumberFormat("pt-PT",{style:"currency",currency:d.currency==="AOA"?"AOA":d.currency,maximumFractionDigits:0}).format(Number(d.amount))}</strong></div>)}</div>:<div className="empty"><div className="empty-icon">◫</div><b>Ainda não existem oportunidades</b><p>Adiciona o primeiro negócio para acompanhares o pipeline.</p><Link className="outline action-link" href="/crm">＋ Adicionar oportunidade</Link></div>}</article><article className="panel tasks"><div className="panel-head"><div><h2>Próximas tarefas</h2><p>O que precisa da tua atenção</p></div><Link href="/crm">Ver CRM ↗</Link></div>{tasks?.length ? <div className="dash-tasks">{tasks.map(t=><div className="dash-task" key={t.id}><span className="task-dot"/><div><b>{t.title}</b><small>{t.due_at ? new Date(t.due_at).toLocaleString("pt-PT") : "Sem data definida"}</small></div></div>)}</div>:<div className="task-empty"><span>✓</span><p>Sem tarefas pendentes.</p></div>}<Link className="outline full action-link" href="/crm">Abrir gestão comercial</Link></article></div>
      <footer>+VENDAS OS <span>BUSINESS · CREATIVITY · TECHNOLOGY</span><span>Versão 0.2.0 · CRM activo</span></footer>
      </div></section></main>;
}
