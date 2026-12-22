import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { createContact, createDeal, deleteContact, updateDealStage, createTask, updateTaskStatus, createPayment, updatePaymentStatus, convertInquiry } from "./actions";

const stages = [
  { value: "new", label: "Novo" },
  { value: "qualified", label: "Qualificado" },
  { value: "proposal", label: "Proposta" },
  { value: "negotiation", label: "Negociação" },
  { value: "won", label: "Ganho" },
  { value: "lost", label: "Perdido" },
];

const money = (amount: number, currency: string) =>
  new Intl.NumberFormat("pt-PT", { style: "currency", currency: currency === "AOA" ? "AOA" : currency, maximumFractionDigits: 0 }).format(amount);

export default async function CRMPage({ searchParams }: { searchParams: Promise<{ success?: string; error?: string }> }) {
  const params = await searchParams;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: membership } = await supabase
    .from("organization_members")
    .select("organization_id, role")
    .eq("user_id", user.id)
    .limit(1)
    .maybeSingle();
  if (!membership) redirect("/onboarding");

  const orgId = membership.organization_id;
  const [{ data: contacts }, { data: deals }, { data: tasks }, { data: payments }, { data: inquiries }, { data: acceptedProposals }] = await Promise.all([
    supabase.from("contacts").select("id, first_name, last_name, email, phone, company, source, status, created_at").eq("organization_id", orgId).order("created_at", { ascending: false }).limit(100),
    supabase.from("deals").select("id, title, amount, currency, stage, created_at, contacts(first_name,last_name)").eq("organization_id", orgId).order("created_at", { ascending: false }).limit(100),
    supabase.from("tasks").select("id,title,description,due_at,status").eq("organization_id", orgId).order("due_at", { ascending: true }).limit(100),
    supabase.from("payments").select("id,amount,currency,method,status,reference,proposal_id,created_at,contacts(first_name,last_name),proposals(title,client_name)").eq("organization_id", orgId).order("created_at", { ascending: false }),
    supabase.from("public_inquiries").select("id,full_name,email,phone,service,message,status,created_at").eq("organization_id", orgId).order("created_at", { ascending: false }).limit(100),
    supabase.from("proposals").select("id,title,client_name,contact_id,amount,currency").eq("organization_id", orgId).eq("status","accepted").order("created_at",{ascending:false}).limit(200),
  ]);
  const inquiryContent = await Promise.all((inquiries ?? []).map(async inquiry => {
    const marker = "FICHEIROS ANEXADOS (armazenamento privado):";
    const markerIndex = inquiry.message.indexOf(marker);
    const message = markerIndex >= 0 ? inquiry.message.slice(0, markerIndex).trim() : inquiry.message;
    const attachmentSection = markerIndex >= 0 ? inquiry.message.slice(markerIndex + marker.length) : "";
    const attachmentLines = Array.from(attachmentSection.matchAll(/^- (.+?) \| (.+?) \| (\d+) bytes \| ([^\r\n]+)$/gm));
    const attachments = await Promise.all(attachmentLines.map(async match => {
      const [, name, path, size, type] = match;
      const { data, error } = await supabase.storage.from("client-briefs").createSignedUrl(path.trim(), 15 * 60);
      return { name: name.trim(), size: Number(size), type: type.trim(), url: error || !data ? null : data.signedUrl };
    }));
    return [inquiry.id, { message, attachments }] as const;
  }));
  const inquiryContentById = new Map(inquiryContent);
  const acceptedRows = acceptedProposals ?? [];
  const paymentRows = payments ?? [];
  const financeMap = new Map<string,{name:string;currency:string;contracted:number;received:number}>();
  for (const proposal of acceptedRows) {
    const key = (proposal.contact_id ?? proposal.client_name.toLowerCase()) + "|" + proposal.currency;
    const row = financeMap.get(key) ?? {name:proposal.client_name,currency:proposal.currency,contracted:0,received:0};
    row.contracted += Number(proposal.amount);
    financeMap.set(key,row);
  }
  for (const payment of paymentRows) {
    if (payment.status !== "confirmed" || !payment.proposal_id) continue;
    const proposal = acceptedRows.find(p=>p.id===payment.proposal_id);
    if (!proposal) continue;
    const key = (proposal.contact_id ?? proposal.client_name.toLowerCase()) + "|" + proposal.currency;
    const row = financeMap.get(key);
    if (row) row.received += Number(payment.amount);
  }
  const financeRows = Array.from(financeMap.values());
  return <main className="crm-shell">
    <header className="crm-top"><Link href="/" className="crm-brand"><span className="brand-symbol" aria-hidden="true"><i/><b/><em/></span>+VENDAS <small>OS</small></Link><nav><Link href="/dashboard">Visão geral</Link><Link className="selected" href="/crm">CRM</Link><form action="/auth/signout" method="post"><button type="submit">Sair</button></form></nav></header>
    <section className="crm-content">
      <div className="crm-heading"><div><p className="eyebrow">GESTÃO COMERCIAL</p><h1>CRM<span>.</span></h1><p className="sub">Contactos, oportunidades e evolução das vendas num só lugar.</p></div><Link className="crm-back" href="/dashboard">← Painel</Link></div>
      {params.success && <p className="crm-alert success">{params.success === "contact" ? "Contacto criado." : params.success === "task" ? "Tarefa criada." : params.success === "payment" ? "Pagamento registado para validação." : params.success === "inquiry" ? "Pedido convertido em lead no CRM (ou contacto já existente associado)." : "Oportunidade criada."}</p>}
      {params.error && <p className="crm-alert error">{params.error === "save" ? "Não foi possível guardar. Verifica os dados e tenta novamente." : params.error === "delete" ? "Não foi possível eliminar este contacto." : params.error?.startsWith("payment") ? "Não foi possível registar/actualizar o pagamento. Confirma se tens permissões de administrador." : params.error?.startsWith("inquiry") ? "Não foi possível converter o pedido. Confirma as permissões e tenta novamente." : "Os dados introduzidos não são válidos."}</p>}
      <div className="crm-stats"><article><small>Contactos</small><strong>{contacts?.length ?? 0}</strong></article><article><small>Oportunidades</small><strong>{deals?.length ?? 0}</strong></article><article><small>Em aberto</small><strong>{deals?.filter(d => !["won","lost"].includes(d.stage)).length ?? 0}</strong></article><article><small>Negócios ganhos</small><strong>{deals?.filter(d => d.stage === "won").length ?? 0}</strong></article></div>
      <div className="crm-grid">
        <section className="crm-panel"><div className="crm-panel-head"><div><h2>Novo contacto</h2><p>Regista um lead ou cliente.</p></div></div>
          <form action={createContact} className="crm-form">
            <label>Nome *<input name="first_name" required minLength={2} maxLength={80} placeholder="Nome" /></label>
            <label>Apelido<input name="last_name" maxLength={80} placeholder="Apelido" /></label>
            <label>Email<input name="email" type="email" maxLength={254} placeholder="email@empresa.com" /></label>
            <label>Telefone<input name="phone" maxLength={40} placeholder="+244 ..." /></label>
            <label>Empresa<input name="company" maxLength={120} placeholder="Nome da empresa" /></label>
            <label>Origem<input name="source" maxLength={80} placeholder="Ex.: Instagram, indicação" /></label>
            <button className="primary" type="submit">＋ Guardar contacto</button>
          </form>
        </section>
        <section className="crm-panel"><div className="crm-panel-head"><div><h2>Nova oportunidade</h2><p>Adiciona uma venda ao pipeline.</p></div></div>
          <form action={createDeal} className="crm-form">
            <label>Nome da oportunidade *<input name="title" required minLength={2} maxLength={160} placeholder="Ex.: Contrato de marketing" /></label>
            <label>Contacto associado<select name="contact_id" defaultValue=""><option value="">Sem contacto associado</option>{(contacts ?? []).map(c=><option key={c.id} value={c.id}>{c.first_name} {c.last_name ?? ""}</option>)}</select></label>
            <div className="crm-form-row"><label>Valor<input name="amount" type="number" min="0" step="0.01" defaultValue="0" /></label><label>Moeda<select name="currency" defaultValue="AOA"><option value="AOA">Kz (AOA)</option><option value="USD">USD</option><option value="EUR">EUR</option></select></label></div>
            <label>Etapa<select name="stage" defaultValue="new">{stages.map(s=><option key={s.value} value={s.value}>{s.label}</option>)}</select></label>
            <button className="primary" type="submit">＋ Criar oportunidade</button>
          </form>
        </section>
      </div>

      <div className="crm-grid crm-task-grid">
        <section className="crm-panel"><div className="crm-panel-head"><div><h2>Nova tarefa</h2><p>Organiza o próximo passo comercial.</p></div></div>
          <form action={createTask} className="crm-form">
            <label>Título da tarefa *<input name="title" required minLength={2} maxLength={160} placeholder="Ex.: Contactar novo lead" /></label>
            <label>Prazo<input name="due_at" type="datetime-local" /></label>
            <label className="crm-wide">Descrição<input name="description" maxLength={500} placeholder="Detalhes e contexto da tarefa" /></label>
            <button className="primary" type="submit">＋ Criar tarefa</button>
          </form>
        </section>
        <section className="crm-panel"><div className="crm-panel-head"><div><h2>Tarefas</h2><p>{tasks?.length ?? 0} tarefas registadas</p></div></div>
          {tasks?.length ? <div className="crm-task-list">{tasks.map(t=><div className="crm-task" key={t.id}><div><b>{t.title}</b><small>{t.due_at ? new Date(t.due_at).toLocaleString("pt-PT") : "Sem prazo definido"}</small>{t.description ? <p>{t.description}</p> : null}</div><form action={updateTaskStatus}><input type="hidden" name="id" value={t.id}/><select name="status" defaultValue={t.status}><option value="open">Aberta</option><option value="in_progress">Em curso</option><option value="done">Concluída</option><option value="cancelled">Cancelada</option></select><button className="stage-save" type="submit">Guardar</button></form></div>)}</div> : <div className="crm-empty"><span>✓</span><b>Sem tarefas registadas.</b><p>Cria uma tarefa para organizar o seguimento dos leads.</p></div>}
        </section>
      </div>

      <section className="crm-panel crm-list-panel"><div className="crm-panel-head"><div><h2>Posição financeira por cliente</h2><p>Valores contratados em propostas aceites, pagamentos confirmados e saldo em aberto.</p></div></div>
        {financeRows.length ? <div className="crm-table-wrap"><table className="crm-table"><thead><tr><th>Cliente</th><th>Moeda</th><th>Contratado</th><th>Recebido</th><th>Saldo</th></tr></thead><tbody>{financeRows.map((r,i)=><tr key={i}><td><b>{r.name}</b></td><td>{r.currency}</td><td>{money(r.contracted,r.currency)}</td><td>{money(r.received,r.currency)}</td><td><b>{money(Math.max(0,r.contracted-r.received),r.currency)}</b></td></tr>)}</tbody></table></div> : <div className="crm-empty"><b>Sem contratos aceites.</b><p>Quando uma proposta for aceite, o valor contratado aparecerá aqui.</p><Link href="/servicos/proposta">Abrir propostas ↗</Link></div>}
      </section>
      <section id="payments" className="crm-panel crm-list-panel"><div className="crm-panel-head"><div><h2>Registo de pagamentos</h2><p>Regista pagamentos ligados a propostas aceites. O saldo considera apenas pagamentos confirmados; pendentes não contam como receita recebida.</p></div></div>
        {(membership.role === "owner" || membership.role === "admin") && acceptedRows.length ? <form action={createPayment} className="crm-form crm-payment-form">
          <label>Valor *<input name="amount" type="number" min="0.01" step="0.01" required placeholder="0" /></label>
          <label>Moeda<select name="currency" defaultValue="AOA"><option value="AOA">Kz (AOA)</option><option value="USD">USD</option><option value="EUR">EUR</option></select></label>
          <label>Método<select name="method" defaultValue="bank_transfer"><option value="bank_transfer">Transferência bancária</option><option value="multicaixa_express">Multicaixa Express</option><option value="visa">Visa</option><option value="mastercard">Mastercard</option><option value="other">Outro</option></select></label>
          <label>Proposta aceite *<select name="proposal_id" required defaultValue=""><option value="">Selecciona a proposta</option>{acceptedRows.map(p=><option key={p.id} value={p.id}>{p.client_name} — {p.title} · {money(Number(p.amount),p.currency)}</option>)}</select></label>
          <label className="crm-wide">Referência / observação<input name="reference" maxLength={120} placeholder="Referência da transferência ou nota interna" /></label>
          <button className="primary" type="submit">＋ Registar pagamento pendente</button>
        </form> : <p className="payment-readonly">{membership.role !== "owner" && membership.role !== "admin" ? "Apenas o proprietário ou um administrador pode registar ou validar pagamentos." : "Ainda não existem propostas aceites. Aceita uma proposta para poderes registar pagamentos associados."}</p>}
        {payments?.length ? <div className="crm-table-wrap"><table className="crm-table"><thead><tr><th>Data</th><th>Cliente / Proposta</th><th>Valor</th><th>Método</th><th>Referência</th><th>Estado</th></tr></thead><tbody>{payments.map(p=>{const contact=Array.isArray(p.contacts)?p.contacts[0]:p.contacts;return <tr key={p.id}><td>{new Date(p.created_at).toLocaleDateString("pt-PT")}</td><td>{(()=>{const proposal=Array.isArray(p.proposals)?p.proposals[0]:p.proposals;return proposal ? proposal.client_name+" — "+proposal.title : contact ? contact.first_name+" "+(contact.last_name??"") : "—";})()}</td><td>{money(Number(p.amount),p.currency)}</td><td>{({bank_transfer:"Transferência",multicaixa_express:"Multicaixa",visa:"Visa",mastercard:"Mastercard",other:"Outro"} as Record<string,string>)[p.method] ?? p.method}</td><td>{p.reference ?? "—"}</td><td>{(membership.role === "owner" || membership.role === "admin") ? <form action={updatePaymentStatus} className="payment-status"><input type="hidden" name="id" value={p.id}/><select name="status" defaultValue={p.status}><option value="pending">Pendente</option><option value="under_review">Em análise</option><option value="confirmed">Confirmado</option><option value="rejected">Rejeitado</option><option value="refunded">Reembolsado</option></select><button className="stage-save" type="submit">Guardar</button></form> : <span>{p.status}</span>}</td></tr>})}</tbody></table></div> : <div className="crm-empty"><span>Kz</span><b>Sem pagamentos registados.</b><p>Os registos adicionados aparecerão aqui.</p></div>}
      </section>
      <section id="inquiries" className="crm-panel crm-list-panel"><div className="crm-panel-head"><div><h2>Pedidos de orçamento</h2><p>{inquiries?.length ?? 0} pedidos recebidos pelo formulário público.</p></div><Link href="/solicitar-orcamento" target="_blank">Abrir formulário ↗</Link></div>
        {inquiries?.length ? <div className="crm-table-wrap"><table className="crm-table"><thead><tr><th>Data</th><th>Nome / Email</th><th>Telefone</th><th>Serviço</th><th>Mensagem</th><th>Estado</th><th>Acção</th></tr></thead><tbody>{inquiries.map(i=><tr key={i.id}><td>{new Date(i.created_at).toLocaleDateString("pt-PT")}</td><td><b>{i.full_name}</b><small>{i.email}</small></td><td>{i.phone ?? "—"}</td><td>{i.service}</td><td className="inquiry-message"><div>{inquiryContentById.get(i.id)?.message ?? i.message}</div>{(inquiryContentById.get(i.id)?.attachments ?? []).length>0&&<div className="inquiry-attachments">{(inquiryContentById.get(i.id)?.attachments ?? []).map((file,index)=><div key={i.id+"-"+index}>{file.url?<a href={file.url} target="_blank" rel="noreferrer">{file.name} ↗</a>:<span>{file.name} · link indisponível</span>}<small>{file.size.toLocaleString("pt-PT")} bytes · {file.type}</small></div>)}</div>}</td><td><span className="inquiry-status">{({new:"Novo",reviewing:"Em análise",converted:"Convertido",closed:"Fechado"} as Record<string,string>)[i.status] ?? i.status}</span></td><td>{i.status !== "converted" && i.status !== "closed" ? <form action={convertInquiry}><input type="hidden" name="id" value={i.id}/><button className="stage-save" type="submit">Converter em lead</button></form> : "—"}</td></tr>)}</tbody></table></div> : <div className="crm-empty"><span>✉</span><b>Ainda não recebeste pedidos.</b><p>Partilha o formulário público para começares a captar pedidos de orçamento.</p><Link href="/solicitar-orcamento" target="_blank">Abrir formulário ↗</Link></div>}
      </section>
      <section className="crm-panel crm-list-panel"><div className="crm-panel-head"><div><h2>Contactos</h2><p>{contacts?.length ?? 0} registos recentes</p></div></div>
        {contacts?.length ? <div className="crm-table-wrap"><table className="crm-table"><thead><tr><th>Contacto</th><th>Empresa</th><th>Email / Telefone</th><th>Origem</th><th></th></tr></thead><tbody>{contacts.map(c=><tr key={c.id}><td><b>{c.first_name} {c.last_name ?? ""}</b><small>{c.status === "lead" ? "Lead" : c.status}</small></td><td>{c.company ?? "—"}</td><td>{c.email ?? "—"}<small>{c.phone ?? ""}</small></td><td>{c.source ?? "—"}</td><td><form action={deleteContact}><input type="hidden" name="id" value={c.id}/><button className="danger-link" type="submit">Eliminar</button></form></td></tr>)}</tbody></table></div> : <div className="crm-empty"><span>♙</span><b>Ainda não existem contactos.</b><p>Cria o primeiro contacto no formulário acima.</p></div>}
      </section>
      <section className="crm-panel crm-list-panel"><div className="crm-panel-head"><div><h2>Pipeline de vendas</h2><p>{deals?.length ?? 0} oportunidades registadas</p></div></div>
        {deals?.length ? <div className="crm-table-wrap"><table className="crm-table"><thead><tr><th>Oportunidade</th><th>Valor</th><th>Contacto</th><th>Etapa</th><th>Actualização</th></tr></thead><tbody>{deals.map(d=>{const contact=Array.isArray(d.contacts)?d.contacts[0]:d.contacts;return <tr key={d.id}><td><b>{d.title}</b></td><td>{money(Number(d.amount),d.currency)}</td><td>{contact ? `${contact.first_name} ${contact.last_name ?? ""}` : "—"}</td><td><form action={updateDealStage}><input type="hidden" name="id" value={d.id}/><select name="stage" defaultValue={d.stage}>{stages.map(s=><option key={s.value} value={s.value}>{s.label}</option>)}</select><button className="stage-save" type="submit">Guardar etapa</button></form></td><td>{new Date(d.created_at).toLocaleDateString("pt-PT")}</td></tr>})}</tbody></table></div> : <div className="crm-empty"><span>◫</span><b>Pipeline ainda vazio.</b><p>Cria uma oportunidade para começares a acompanhar as vendas.</p></div>}
      </section>
    </section>
  </main>;
}
