import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createPayment, updatePaymentStatus } from "../crm/actions";
import "./finance.css";

const money=(value:number,currency:string)=>new Intl.NumberFormat("pt-PT",{style:"currency",currency,maximumFractionDigits:0}).format(value);
const statusLabel:Record<string,string>={pending:"Pendente",under_review:"Em análise",confirmed:"Confirmado",rejected:"Rejeitado",refunded:"Reembolsado"};
const methodLabel:Record<string,string>={bank_transfer:"Transferência",multicaixa_express:"Multicaixa Express",visa:"Visa",mastercard:"Mastercard",other:"Outro"};

export default async function FinancePage({searchParams}:{searchParams:Promise<{success?:string;error?:string}>}){
 const params=await searchParams;
 const supabase=await createClient();
 const {data:{user}}=await supabase.auth.getUser();
 if(!user) redirect("/login");
 const {data:membership}=await supabase.from("organization_members").select("organization_id,role").eq("user_id",user.id).limit(1).maybeSingle();
 if(!membership) redirect("/onboarding");
 const orgId=membership.organization_id,canManage=["owner","admin"].includes(membership.role);
 const [{data:proposals},{data:payments}]=await Promise.all([
  supabase.from("proposals").select("id,title,client_name,amount,currency,status,created_at").eq("organization_id",orgId).eq("status","accepted").order("created_at",{ascending:false}).limit(200),
  supabase.from("payments").select("id,amount,currency,method,status,reference,created_at,proposal_id,proposals(title,client_name)").eq("organization_id",orgId).order("created_at",{ascending:false}).limit(300)
 ]);
 const contracts=proposals??[],rows=payments??[];
 const totals=new Map<string,{contracted:number;received:number;pending:number;balance:number}>();
 for(const p of contracts){const x=totals.get(p.currency)??{contracted:0,received:0,pending:0,balance:0};x.contracted+=Number(p.amount);totals.set(p.currency,x);}
 for(const p of rows){const x=totals.get(p.currency)??{contracted:0,received:0,pending:0,balance:0};if(p.status==="confirmed")x.received+=Number(p.amount);if(["pending","under_review"].includes(p.status))x.pending+=Number(p.amount);totals.set(p.currency,x);}
 for(const x of totals.values())x.balance=Math.max(0,x.contracted-x.received);
 const pendingCount=rows.filter(p=>["pending","under_review"].includes(p.status)).length;
 return <main className="crm-shell finance-shell">
  <header className="crm-top"><Link href="/dashboard" className="crm-brand"><span className="brand-symbol" aria-hidden="true"><i/><b/><em/></span>+VENDAS <small>OS</small></Link><nav><Link href="/dashboard">Painel</Link><Link href="/crm">CRM</Link><Link href="/servicos/proposta">Propostas</Link><span className="selected">Financeiro</span></nav></header>
  <section className="crm-content">
   <div className="crm-heading"><div><p className="eyebrow">GESTÃO / CONTROLO FINANCEIRO</p><h1>Financeiro<span>.</span></h1><p className="sub">Acompanha valores contratados, recebimentos confirmados e pagamentos por validar.</p></div><Link className="crm-back" href="/crm">← CRM</Link></div>
   {params.success&&<p className="crm-alert success">{params.success==="payment"?"Pagamento registado como pendente de validação.":"Estado do pagamento actualizado."}</p>}
   {params.error&&<p className="crm-alert error">{params.error==="payment_transition"?"Este estado não é permitido: pagamentos rejeitados ou reembolsados são finais; pagamentos confirmados só podem ser reembolsados.":params.error==="payment_exceeds"?"O total de pagamentos activos ultrapassa o valor contratado. Confirma os registos antes de validar.":params.error==="payment_permission"?"Apenas o proprietário ou um administrador pode validar pagamentos.":params.error==="payment_proposal"?"A proposta associada não está aceite ou a moeda/valor do pagamento não corresponde ao contrato.":"Não foi possível concluir a operação. Confirma os dados e tenta novamente."}</p>}
   <div className="finance-metrics">{Array.from(totals.entries()).map(([currency,v])=><article key={currency}><small>Contratado · {currency}</small><strong>{money(v.contracted,currency)}</strong><div><span>Recebido</span><b>{money(v.received,currency)}</b></div><div><span>Saldo por receber</span><b>{money(v.balance,currency)}</b></div><div><span>Em validação</span><b>{money(v.pending,currency)}</b></div></article>)}</div>
   <section className="crm-panel crm-list-panel"><div className="crm-panel-head"><div><h2>Registar recebimento</h2><p>Os pagamentos ficam pendentes. Só passam a receita recebida depois da confirmação administrativa.</p></div></div>
    {canManage&&contracts.length?<form action={createPayment} className="crm-form finance-form"><input type="hidden" name="return_to" value="/finance"/>
      <label>Valor *<input name="amount" type="number" min="0.01" step="0.01" required placeholder="0"/></label>
      <label>Moeda<select name="currency" defaultValue="AOA"><option value="AOA">Kz (AOA)</option><option value="USD">USD</option><option value="EUR">EUR</option></select></label>
      <label>Método<select name="method" defaultValue="bank_transfer"><option value="bank_transfer">Transferência bancária</option><option value="multicaixa_express">Multicaixa Express</option><option value="visa">Visa</option><option value="mastercard">Mastercard</option><option value="other">Outro</option></select></label>
      <label>Proposta aceite *<select name="proposal_id" required defaultValue=""><option value="">Selecciona a proposta</option>{contracts.map(p=><option key={p.id} value={p.id}>{p.client_name} — {p.title} · {money(Number(p.amount),p.currency)}</option>)}</select></label>
      <label className="crm-wide">Referência / observação<input name="reference" maxLength={120} placeholder="Referência da transferência ou nota interna"/></label>
      <button className="primary" type="submit">＋ Registar pagamento pendente</button>
     </form>:<p className="payment-readonly">{!canManage?"Apenas o proprietário ou administrador pode registar e validar pagamentos.":"Ainda não existem propostas aceites. Aceita uma proposta antes de registar recebimentos."}</p>}
   </section>
   <section className="crm-panel crm-list-panel"><div className="crm-panel-head"><div><h2>Movimentos</h2><p>{rows.length} registos · {pendingCount} aguardam validação.</p></div></div>
    {rows.length?<div className="crm-table-wrap"><table className="crm-table"><thead><tr><th>Data</th><th>Cliente / proposta</th><th>Valor</th><th>Método</th><th>Referência</th><th>Estado</th></tr></thead><tbody>{rows.map(p=>{const proposal=Array.isArray(p.proposals)?p.proposals[0]:p.proposals;return <tr key={p.id}><td>{new Date(p.created_at).toLocaleDateString("pt-PT")}</td><td>{proposal?proposal.client_name+" — "+proposal.title:"Proposta não disponível"}</td><td>{money(Number(p.amount),p.currency)}</td><td>{methodLabel[p.method]??p.method}</td><td>{p.reference??"—"}</td><td>{canManage?<form action={updatePaymentStatus} className="payment-status"><input type="hidden" name="id" value={p.id}/><input type="hidden" name="return_to" value="/finance"/><select name="status" defaultValue={p.status}><option value="pending">Pendente</option><option value="under_review">Em análise</option><option value="confirmed">Confirmado</option><option value="rejected">Rejeitado</option><option value="refunded">Reembolsado</option></select><button className="stage-save" type="submit">Guardar</button></form>:<span>{statusLabel[p.status]??p.status}</span>}</td></tr>})}</tbody></table></div>:<div className="crm-empty"><b>Sem movimentos financeiros.</b><p>Os pagamentos registados aparecerão aqui.</p></div>}
   </section>
   <p className="finance-note">Os totais são separados por moeda. Pagamentos pendentes, em análise, rejeitados ou reembolsados não são contabilizados como receita recebida.</p>
  </section>
 </main>;
}
