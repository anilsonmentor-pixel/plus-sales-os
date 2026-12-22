import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

const navigation = ["Visão geral", "CRM", "Pipeline", "Marketing", "Redes sociais", "Conteúdos IA", "Automações", "Analytics", "Clientes & pagamentos", "Definições"];
const metrics = [{label:"Leads",value:"—",note:"A ligar ao CRM"},{label:"Clientes",value:"—",note:"A ligar ao CRM"},{label:"Oportunidades",value:"—",note:"Pipeline comercial"},{label:"Receita",value:"—",note:"Pagamentos por validar"}];
export default async function Home() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { data: memberships, error } = await supabase
    .from("organization_members")
    .select("organization_id, role, organizations(name)")
    .eq("user_id", user.id)
    .limit(1);
  if (error) throw new Error("Não foi possível carregar o espaço de trabalho.");
  if (!memberships?.length) redirect("/onboarding");
  const membership = memberships[0];
  const organization = Array.isArray(membership.organizations) ? membership.organizations[0] : membership.organizations;
  return <main className="shell">
    <aside className="sidebar"><a className="brand" href="#"><span>+</span>SALES<small>OS · WORKSPACE</small></a><div className="workspace"><span className="avatar">S</span><div><b>{organization?.name ?? "Minha empresa"}</b><small>Espaço de trabalho</small></div><span className="chevron">⌄</span></div><p className="nav-label">WORKSPACE</p><nav>{navigation.map((item,i)=><a className={i===0?"active":""} href="#" key={item}><span className="nav-icon">{["⌂","▦","◫","✳","◎","✎","↗","▥","◷","⚙"][i]}</span>{item}{i===4||i===6?<i className="soon">breve</i>:null}</a>)}</nav><div className="sidebar-bottom"><div className="help">Precisas de ajuda?<small>Centro de suporte +SALES</small></div><div className="profile"><span className="avatar red">A</span><div><b>{user.user_metadata?.full_name ?? user.email ?? "Utilizador"}</b><small>Plano de demonstração</small></div><span>•••</span></div></div></aside>
    <section className="main"><header><div className="crumb">Workspace <span>/</span> Visão geral</div><div className="header-actions"><form action="/auth/signout" method="post"><button type="submit" aria-label="Terminar sessão">Sair</button></form><button aria-label="Pesquisar">⌕</button><button aria-label="Notificações">♧</button><span className="avatar red">A</span></div></header>
      <div className="content"><div className="welcome"><div><p className="eyebrow">SEGUNDA-FEIRA · PAINEL DE CONTROLO</p><h1>Visão geral<span>.</span></h1><p className="sub">Acompanha o crescimento do teu negócio num só lugar.</p></div><button className="primary">＋ Nova atividade</button></div>
      <div className="notice"><span>✦</span><div><b>O teu espaço de trabalho está pronto para configurar.</b><p>Conecta o CRM e as fontes de dados para começares a acompanhar resultados reais.</p></div><span className="notice-tag">CONFIGURAÇÃO INICIAL</span></div>
      <div className="section-head"><div><h2>Indicadores principais</h2><p>Resumo do desempenho comercial</p></div><button className="period">Últimos 30 dias　⌄</button></div>
      <div className="metrics">{metrics.map((m,i)=><article className="metric" key={m.label}><div className="metric-top"><span>{m.label}</span><span className="metric-icon">{["↗","♙","◫","Kz"][i]}</span></div><strong>{m.value}</strong><small>{m.note}</small></article>)}</div>
      <div className="lower"><article className="panel pipeline"><div className="panel-head"><div><h2>Pipeline de vendas</h2><p>Oportunidades por etapa</p></div><a href="#">Abrir CRM ↗</a></div><div className="empty"><div className="empty-icon">◫</div><b>Ainda não existem oportunidades</b><p>Adiciona o primeiro lead para começares a gerir o teu pipeline.</p><button className="outline">＋ Adicionar lead</button></div></article><article className="panel tasks"><div className="panel-head"><div><h2>Próximas tarefas</h2><p>O que precisa da tua atenção</p></div><a href="#">Ver todas ↗</a></div><div className="task-empty"><span>✓</span><p>Sem tarefas agendadas.</p></div><button className="outline full">＋ Criar tarefa</button></article></div>
      <footer>+SALES OS <span>MARKETING & CRESCIMENTO EMPRESARIAL</span><span>Versão 0.1.0 · Ambiente de demonstração</span></footer>
      </div></section></main>;
}
