import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { startFreeTrial } from "./actions";
import "./planos.css";

type SearchParams = Promise<{ expired?: string; error?: string }>;

export default async function PlansPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: membership } = await supabase
    .from("organization_members")
    .select("organization_id,role,organizations(name)")
    .eq("user_id", user.id)
    .limit(1)
    .maybeSingle();

  if (!membership) redirect("/onboarding");

  const { data: subscription } = await supabase
    .from("organization_subscriptions")
    .select("plan_key,status,trial_started_at,trial_ends_at,current_period_end")
    .eq("organization_id", membership.organization_id)
    .maybeSingle();

  const org = Array.isArray(membership.organizations) ? membership.organizations[0] : membership.organizations;
  const trialActive = subscription?.plan_key === "free_trial"
    && subscription.status === "trialing"
    && !!subscription.trial_ends_at
    && new Date(subscription.trial_ends_at).getTime() > Date.now();

  if (subscription?.status === "active" && (!subscription.current_period_end || new Date(subscription.current_period_end).getTime() > Date.now())) {
    redirect("/dashboard");
  }

  const date = subscription?.trial_ends_at
    ? new Intl.DateTimeFormat("pt-PT", { dateStyle: "long", timeStyle: "short" }).format(new Date(subscription.trial_ends_at))
    : null;

  const errorMessages: Record<string, string> = {
    owner: "Apenas o proprietário do espaço pode ativar o período experimental.",
    used: "Este espaço já utilizou o período experimental. Escolhe um plano pago para continuar.",
    start: "Não foi possível ativar o período experimental. Tenta novamente.",
    workspace: "Não foi possível verificar o teu espaço de trabalho.",
  };

  return <main className="plans-page">
    <header className="plans-top">
      <Link href="/" className="plans-brand"><span className="plans-mark">+</span>VENDAS</Link>
      <span>PLANOS &amp; SUBSCRIÇÃO</span>
      <div className="plans-top-actions">{user.app_metadata?.platform_role === "admin" && <Link href="/planos/validacao">Validar pagamentos</Link>}<form action="/auth/signout" method="post"><button type="submit">Terminar sessão</button></form></div>
    </header>

    <section className="plans-intro">
      <p className="plans-eyebrow">ACESSO AO SOFTWARE</p>
      <h1>Escolhe o plano de<br/><em>acesso à plataforma.</em></h1>
      <p>O espaço de trabalho {org?.name ? <strong>{org.name}</strong> : ""} está preparado. Selecciona o período experimental ou consulta as opções de subscrição para continuar a utilizar o software.</p>
    </section>

    {params.expired === "1" && <div className="plans-alert">O período de acesso terminou. Os teus dados continuam guardados; seleciona uma subscrição para voltar a utilizar o workspace.</div>}
    {params.error && <div className="plans-alert">{errorMessages[params.error] ?? "Ocorreu um problema. Tenta novamente."}</div>}

    <section className="plans-grid">
      <article className="plan-card plan-trial">
        <div className="plan-card-head"><span className="plan-label">EXPERIMENTA</span><span className="plan-tag">14 DIAS</span></div>
        <h2>Free Trial</h2>
        <p className="plan-price">Grátis <small>/ 14 dias</small></p>
        <p className="plan-description">Experimenta o workspace +VENDAS durante duas semanas, sem cobrança nesta fase.</p>
        <ul>
          <li>14 dias de acesso experimental</li>
          <li>Workspace e ferramentas disponíveis</li>
          <li>Sem cobrança automática</li>
          <li>Os teus dados permanecem guardados após o fim do trial</li>
        </ul>
        {trialActive ? <div className="trial-running"><strong>Período experimental activo</strong><span>Termina em {date}</span><Link href="/dashboard">Entrar no workspace ↗</Link></div>
          : subscription?.plan_key === "free_trial" ? <div className="trial-running expired"><strong>Trial terminado</strong><span>Terminou em {date}</span><span>Este espaço não pode iniciar outro trial.</span></div>
          : <form action={startFreeTrial}><button className="plan-cta" type="submit" disabled={membership.role !== "owner"}>Activar 14 dias grátis <span>↗</span></button>{membership.role !== "owner" && <small className="plan-note">Pede ao proprietário do workspace para ativar o trial.</small>}</form>}
      </article>

      <article className="plan-card plan-paid">
        <div className="plan-card-head"><span className="plan-label">CONTINUIDADE</span><span className="plan-tag muted">SUBSCRIÇÃO</span></div>
        <h2>Planos pagos</h2>
        <p className="plan-price">À medida <small>/ 30 dias</small></p>
        <p className="plan-description">Continua a utilizar a +VENDAS depois do período experimental, com um plano adequado à tua operação.</p>
        <ul>
          <li>Subscrição para manter o acesso</li>
          <li>Multicaixa Express ou transferência bancária</li>
          <li>Histórico e dados do workspace preservados</li>
          <li>Ativação após confirmação do pagamento</li>
        </ul>
        <div className="payment-unavailable"><strong>Pagamento por transferência ou Multicaixa</strong><span>Escolhe o plano, consulta os dados de recebimento e envia o comprovativo para validação administrativa.</span><Link className="plan-cta" href="/planos/pagamento">Continuar para pagamento <span>↗</span></Link></div>
      </article>
    </section>

    <footer className="plans-footer"><span>+VENDAS WORKSPACE</span><span>ACESSO SEGURO · ANGOLA</span></footer>
  </main>;
}
