import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getPaymentDetails, getPlanPrice, paidPlans } from "../payment-config";
import { submitManualPayment } from "./actions";
import "../planos.css";

export default async function ManualPaymentPage({searchParams}:{searchParams:Promise<{error?:string;success?:string}>}) {
  const params=await searchParams;
  const supabase=await createClient();
  const {data:{user}}=await supabase.auth.getUser();
  if(!user) redirect("/login");
  const {data:membership}=await supabase.from("organization_members")
    .select("organization_id,role").eq("user_id",user.id).limit(1).maybeSingle();
  if(!membership) redirect("/onboarding");
  const {data:subscription}=await supabase.from("organization_subscriptions")
    .select("status,current_period_end").eq("organization_id",membership.organization_id).maybeSingle();
  if(subscription?.status==="active"&&(!subscription.current_period_end||new Date(subscription.current_period_end)>new Date()))
    redirect("/dashboard");

  const details=getPaymentDetails();
  const configured=paidPlans.filter(p=>getPlanPrice(p.key)!==null);
  const errors:Record<string,string>={
    configuration:"O plano, método de pagamento ou comprovativo não está configurado corretamente.",
    upload:"Não foi possível guardar o comprovativo. Tenta novamente.",
    save:"O comprovativo foi recebido, mas não foi possível registar o pedido. Contacta o suporte.",
  };
  return <main className="plans-page">
    <header className="plans-top"><Link href="/" className="plans-brand"><span className="plans-mark">+</span>VENDAS</Link><span>PAGAMENTO MANUAL</span><Link href="/planos">Voltar aos planos</Link></header>
    <section className="plans-intro"><p className="plans-eyebrow">CHECKOUT · ANGOLA</p><h1>Confirma o teu<br/><em>plano +VENDAS.</em></h1><p>Escolhe o plano, paga por Multicaixa Express ou transferência bancária e envia o comprovativo. O acesso é ativado após validação.</p></section>
    {params.error&&<div className="plans-alert">{errors[params.error]??"Não foi possível concluir o pedido."}</div>}
    {params.success==="submitted"&&<div className="plans-success"><strong>Comprovativo enviado.</strong><span>O pedido está pendente de validação administrativa. Ainda não foi confirmado qualquer pagamento.</span><Link href="/planos">Voltar aos planos</Link></div>}
    {configured.length===0||(!details.expressPhone&&!details.iban)?<div className="plans-alert">Checkout indisponível: {configured.length===0?"os preços dos planos ainda não foram configurados.":"os dados de recebimento (Multicaixa Express ou IBAN) ainda não foram configurados."} O responsável da plataforma deve concluir essa configuração antes de receber pagamentos.</div>:
    <form action={submitManualPayment} className="manual-checkout" encType="multipart/form-data">
      <section className="manual-checkout-panel"><h2>01 · Escolhe o pacote</h2><div className="manual-plan-options">{configured.map((plan,index)=><label className="manual-plan-option" key={plan.key}><input type="radio" name="plan_key" value={plan.key} required defaultChecked={index===0}/><span><b>{plan.name}</b><small>{plan.description}</small></span><strong>{new Intl.NumberFormat("pt-PT",{style:"currency",currency:"AOA",maximumFractionDigits:0}).format(getPlanPrice(plan.key)!)}/30 dias</strong></label>)}</div></section>
      <section className="manual-checkout-panel"><h2>02 · Método de pagamento</h2><div className="manual-methods">
        {details.expressPhone&&<label className="manual-method"><input type="radio" name="method" value="multicaixa_express" required/><span><b>Multicaixa Express</b><small>Número: {details.expressPhone}{details.expressName?" · Titular: "+details.expressName:""}</small></span></label>}
        {details.iban&&<label className="manual-method"><input type="radio" name="method" value="bank_transfer" required/><span><b>Transferência bancária</b><small>{details.bank?details.bank+" · ":""}IBAN: {details.iban}{details.holder?" · Titular: "+details.holder:""}</small></span></label>}
        {!details.expressPhone&&!details.iban&&<p className="payment-readonly">Os dados de recebimento ainda não foram configurados. O checkout será disponibilizado assim que o responsável os adicionar.</p>}
      </div></section>
      <section className="manual-checkout-panel"><h2>03 · Envia o comprovativo</h2><label className="manual-field">Referência da operação (opcional)<input name="reference" maxLength={120} placeholder="Referência apresentada pelo banco ou aplicação"/></label><label className="manual-field">Comprovativo (PDF, JPG, PNG ou WebP)<input name="proof" type="file" accept=".pdf,image/jpeg,image/png,image/webp" required/><small>Máximo 3 MB. O ficheiro fica privado e só pode ser consultado pela administração.</small></label><button className="plan-cta" type="submit">Enviar para validação <span>↗</span></button><p className="manual-legal">O envio do comprovativo não confirma o pagamento nem ativa imediatamente a subscrição. A administração verifica o recebimento antes de conceder acesso.</p></section>
    </form>}
    <footer className="plans-footer"><span>+VENDAS WORKSPACE</span><span>PAGAMENTO SUJEITO A VALIDAÇÃO</span></footer>
  </main>;
}
