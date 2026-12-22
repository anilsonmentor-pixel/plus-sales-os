import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { reviewManualPayment } from "../pagamento/actions";
import "../planos.css";

export default async function PaymentReviewPage({searchParams}:{searchParams:Promise<{error?:string;success?:string}>}) {
  const params=await searchParams;
  const supabase=await createClient();
  const {data:{user}}=await supabase.auth.getUser();
  if(!user) redirect("/login");
  const {data:membership}=await supabase.from("organization_members")
    .select("organization_id,role").eq("user_id",user.id).limit(1).maybeSingle();
  if(!membership) redirect("/onboarding");
  if(!["owner","admin"].includes(membership.role)) redirect("/dashboard?error=permission");
  const {data:requests}=await supabase.from("subscription_payment_requests")
    .select("id,plan_key,amount,currency,method,payer_reference,proof_path,status,created_at,review_note")
    .eq("organization_id",membership.organization_id).order("created_at",{ascending:false}).limit(100);
  const rows=await Promise.all((requests??[]).map(async request=>{
    const {data}=await supabase.storage.from("subscription-proofs").createSignedUrl(request.proof_path,300);
    return {...request,proofUrl:data?.signedUrl??null};
  }));
  return <main className="plans-page">
    <header className="plans-top"><Link href="/" className="plans-brand"><span className="plans-mark">+</span>VENDAS</Link><span>VALIDAÇÃO DE PAGAMENTOS</span><Link href="/planos">Planos</Link></header>
    <section className="plans-intro"><p className="plans-eyebrow">ÁREA ADMINISTRATIVA</p><h1>Pedidos de<br/><em>pagamento.</em></h1><p>Verifica o recebimento na conta oficial antes de confirmar qualquer pedido.</p></section>
    {params.success&&<div className="plans-success"><strong>{params.success==="confirmed"?"Pagamento confirmado.":"Pedido rejeitado."}</strong><span>{params.success==="confirmed"?"A subscrição foi ativada por 30 dias.":"O pedido foi marcado como rejeitado."}</span></div>}
    {params.error&&<div className="plans-alert">Não foi possível concluir a validação ({params.error}).</div>}
    <div className="payment-review-list">{rows.length?rows.map(request=><article className="payment-review-card" key={request.id}>
      <div className="payment-review-head"><div><span className="plan-label">{request.plan_key.toUpperCase()}</span><h2>{new Intl.NumberFormat("pt-PT",{style:"currency",currency:request.currency,maximumFractionDigits:0}).format(Number(request.amount))}</h2></div><span className={"payment-state "+request.status}>{request.status==="pending"?"Pendente":request.status==="confirmed"?"Confirmado":"Rejeitado"}</span></div>
      <p>{request.method==="multicaixa_express"?"Multicaixa Express":"Transferência bancária"} · {request.payer_reference||"Sem referência"} · {new Date(request.created_at).toLocaleString("pt-PT")}</p>
      {request.proofUrl?<a className="proof-link" href={request.proofUrl} target="_blank" rel="noreferrer">Abrir comprovativo privado ↗</a>:<p>Comprovativo indisponível.</p>}
      {request.status==="pending"&&<form action={reviewManualPayment} className="review-actions"><input type="hidden" name="id" value={request.id}/><input name="note" maxLength={300} placeholder="Nota interna (opcional)"/><button name="status" value="confirmed" type="submit">Confirmar pagamento</button><button name="status" value="rejected" type="submit" className="reject">Rejeitar</button></form>}
      {request.review_note&&<small>Nota: {request.review_note}</small>}
    </article>):<div className="crm-empty"><b>Sem pedidos de pagamento.</b><p>Os comprovativos enviados aparecerão aqui.</p></div>}</div>
    <footer className="plans-footer"><span>+VENDAS WORKSPACE</span><span>ACESSO RESTRITO A OWNER / ADMIN</span></footer>
  </main>;
}
