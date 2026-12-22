import Link from "next/link";
import { submitInquiry } from "./actions";
import "./form.css";

export const metadata = {
  title: "Solicitar orçamento | +SALES",
  description: "Envia o teu pedido de serviço à equipa +SALES.",
};

export default async function RequestQuote({ searchParams }: { searchParams: Promise<{ success?: string; error?: string }> }) {
  const params = await searchParams;
  return <main className="quote-page">
    <header className="quote-nav"><Link href="/" className="quote-logo"><span>+</span>SALES</Link><Link href="/servicos">← Ver serviços</Link></header>
    <section className="quote-wrap">
      <div className="quote-intro"><p className="quote-kicker">+SALES / NOVO PROJECTO</p><h1>Vamos falar sobre<br/><em>o teu próximo passo.</em></h1><p>Conta-nos o que a tua empresa precisa. A equipa vai analisar o pedido e preparar o seguimento.</p><div className="quote-note"><b>Sem compromisso.</b><span>O pedido não confirma uma contratação. Âmbito, preço e prazo são definidos numa proposta.</span></div></div>
      <div className="quote-card">
        {params.success && <p className="quote-alert success" role="status">Pedido recebido. Obrigado pelo interesse. A equipa +SALES irá analisar a informação.</p>}
        {params.error && <p className="quote-alert error" role="alert">Não foi possível enviar o pedido. Confirma os campos e tenta novamente.</p>}
        <form action={submitInquiry} className="quote-form">
          <label>Nome completo *<input name="full_name" required minLength={2} maxLength={120} placeholder="O teu nome"/></label>
          <label>Email *<input name="email" type="email" required maxLength={254} placeholder="nome@empresa.com"/></label>
          <label>Telefone (opcional)<input name="phone" type="tel" maxLength={40} placeholder="+244 ..."/></label>
          <label>Serviço pretendido *<select name="service" required defaultValue=""><option value="" disabled>Selecciona uma área</option><option>Website ou landing page</option><option>Branding e identidade visual</option><option>Marketing e conteúdos</option><option>CRM e organização comercial</option><option>Business Intelligence e relatórios</option><option>Pacote +SALES Start</option><option>Pacote +SALES Business</option><option>Pacote +SALES Growth</option><option>Outro / ainda não sei</option></select></label>
          <label>Descreve brevemente o que precisas *<textarea name="message" required minLength={10} maxLength={2000} rows={5} placeholder="Objectivos, necessidades, prazo ou contexto do projecto..."/></label>
          <div className="quote-trap" aria-hidden="true"><label>Não preencher<input name="website" tabIndex={-1} autoComplete="off"/></label></div>
          <button type="submit">Enviar pedido <span>↗</span></button>
          <small>Os dados serão usados apenas para analisar e responder ao teu pedido comercial.</small>
        </form>
      </div>
    </section>
    <footer className="quote-footer"><Link href="/">+SALES · Business &amp; Technology Solutions</Link><span>Pedido de orçamento</span></footer>
  </main>;
}
