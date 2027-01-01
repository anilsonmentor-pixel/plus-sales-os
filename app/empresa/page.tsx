import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import WorkspaceShell from "@/app/components/workspace-shell";
import "./empresa.css";

const money = (amount: number, currency: string) => new Intl.NumberFormat("pt-PT", {
  style: "currency", currency, maximumFractionDigits: 0,
}).format(amount);

export default async function CompanyWorkspacePage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { data: membership, error: memberError } = await supabase
    .from("organization_members")
    .select("organization_id,role,organizations(name)")
    .eq("user_id", user.id).limit(1).maybeSingle();
  if (memberError) throw new Error("Não foi possível carregar a empresa.");
  if (!membership) redirect("/onboarding");
  const org = Array.isArray(membership.organizations) ? membership.organizations[0] : membership.organizations;
  const orgId = membership.organization_id;

  const [profileResult, departmentResult, employeeResult, meetingResult, cashflowResult, forecastResult] = await Promise.all([
    supabase.from("company_profiles").select("display_name,industry,operating_stage,base_currency").eq("organization_id", orgId).maybeSingle(),
    supabase.from("departments").select("id,name,is_active").eq("organization_id", orgId).eq("is_active", true),
    supabase.from("employees").select("id,status").eq("organization_id", orgId),
    supabase.from("meetings").select("id,title,starts_at,status").eq("organization_id", orgId).eq("status", "scheduled").gte("starts_at", new Date().toISOString()).order("starts_at").limit(4),
    supabase.from("cashflow_entries").select("direction,amount,currency,status").eq("organization_id", orgId).eq("status", "recorded").limit(500),
    supabase.from("financial_forecasts").select("id,period_start,scenario,currency,expected_inflow,expected_outflow").eq("organization_id", orgId).order("period_start").limit(4),
  ]);
  const setupReady = ![profileResult, departmentResult, employeeResult, meetingResult, cashflowResult, forecastResult].some(r => r.error);
  const profile = profileResult.data;
  const cash = cashflowResult.data ?? [];
  const cashTotals = cash.reduce<Record<string, {inflow:number;outflow:number}>>((acc, row) => {
    const currency = row.currency ?? "AOA";
    acc[currency] ??= {inflow:0,outflow:0};
    acc[currency][row.direction as "inflow"|"outflow"] += Number(row.amount);
    return acc;
  }, {});
  const cashSummary = Object.entries(cashTotals).map(([currency, totals]) =>
    <div className="company-cash-line" key={currency}><span>{currency}</span><b>{money(totals.inflow - totals.outflow, currency)}</b><small>Entradas {money(totals.inflow,currency)} · Saídas {money(totals.outflow,currency)}</small></div>
  );
  const displayName = user.user_metadata?.full_name ?? user.email ?? "Utilizador";
  const stage = ({idea:"Em fase de ideia",pre_launch:"Pré-lançamento",operating:"Em actividade"} as Record<string,string>)[profile?.operating_stage ?? "idea"];

  return <WorkspaceShell organizationName={org?.name ?? "Minha empresa"} displayName={displayName} role={membership.role}>
    <div className="company-page">
      <div className="company-heading">
        <div><p className="eyebrow">ESPAÇO EMPRESARIAL PRIVADO</p><h1>{profile?.display_name ?? org?.name ?? "A tua empresa"}<span>.</span></h1><p>O centro de comando para organizar a equipa e gerir a operação.</p></div>
        <Link href="/settings" className="company-secondary">Configurar empresa ↗</Link>
      </div>
      {!setupReady && <div className="company-setup-alert"><b>Configuração técnica pendente.</b><p>As novas áreas precisam que a migração do workspace seja aplicada e validada no Supabase. Os dados actuais da empresa não foram alterados.</p></div>}
      <div className="company-status"><span className="company-status-dot"/><div><b>{stage}</b><small>{profile?.industry ?? "Sector ainda não definido"} · {profile?.base_currency ?? "AOA"}</small></div><span className="company-status-tag">WORKSPACE ACTIVO</span></div>
      <div className="company-stats">
        <article><small>Departamentos activos</small><strong>{departmentResult.data?.length ?? "—"}</strong><span>Estrutura organizacional</span></article>
        <article><small>Colaboradores</small><strong>{employeeResult.data?.length ?? "—"}</strong><span>Directório da empresa</span></article>
        <article><small>Reuniões futuras</small><strong>{meetingResult.data?.length ?? "—"}</strong><span>Agenda da equipa</span></article>
        <article><small>Previsões registadas</small><strong>{forecastResult.data?.length ?? "—"}</strong><span>Planeamento financeiro</span></article>
      </div>
      <div className="company-grid">
        <section className="company-panel"><div className="company-panel-head"><div><h2>Estrutura da empresa</h2><p>Departamentos e responsabilidades.</p></div><Link href="/empresa/equipa">Gerir equipa ↗</Link></div>
          {departmentResult.data?.length ? <div className="company-departments">{departmentResult.data.map(d=><div key={d.id}><span className="company-dept-mark">+</span><b>{d.name}</b><small>Activo</small></div>)}</div> : <div className="company-empty">Os departamentos aparecerão aqui depois de a configuração estar activa.</div>}
        </section>
        <section className="company-panel"><div className="company-panel-head"><div><h2>Fluxo de caixa</h2><p>Saldo líquido por moeda, sem conversões implícitas.</p></div><Link href="/empresa/financas">Abrir finanças ↗</Link></div>
          {cashSummary.length ? cashSummary : <div className="company-empty">Ainda não existem movimentos financeiros registados.</div>}
        </section>
        <section className="company-panel"><div className="company-panel-head"><div><h2>Próximas reuniões</h2><p>Agenda da organização.</p></div><Link href="/empresa/reunioes">Ver calendário ↗</Link></div>
          {meetingResult.data?.length ? <div className="company-list">{meetingResult.data.map(m=><div key={m.id}><b>{m.title}</b><small>{new Date(m.starts_at).toLocaleString("pt-PT",{dateStyle:"medium",timeStyle:"short"})}</small></div>)}</div> : <div className="company-empty">Agenda sem reuniões futuras.</div>}
        </section>
        <section className="company-panel"><div className="company-panel-head"><div><h2>Planeamento financeiro</h2><p>Previsões e cenários registados.</p></div><Link href="/empresa/previsoes">Ver previsões ↗</Link></div>
          {forecastResult.data?.length ? <div className="company-list">{forecastResult.data.map(f=><div key={f.id}><b>{new Date(f.period_start+"T00:00:00").toLocaleDateString("pt-PT",{month:"long",year:"numeric"})} · {f.scenario}</b><small>{money(Number(f.expected_inflow)-Number(f.expected_outflow),f.currency)} líquidos previstos</small></div>)}</div> : <div className="company-empty">Adiciona previsões para acompanhar os próximos meses.</div>}
        </section>
      </div>
      <div className="company-quicklinks"><Link href="/empresa/equipa">＋ Registar colaborador</Link><Link href="/empresa/reunioes">＋ Agendar reunião</Link><Link href="/empresa/financas">＋ Movimento de caixa</Link><Link href="/empresa/previsoes">＋ Criar previsão</Link></div>
      <p className="company-disclaimer">A Sellmore fornece um espaço digital de gestão. Este workspace não substitui o registo legal da empresa, licenças, contabilidade certificada ou representação jurídica.</p>
    </div>
  </WorkspaceShell>;
}
