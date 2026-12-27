import Link from "next/link";
import BrandMark from "@/app/components/brand-mark";
import { submitInquiry } from "./actions";
import "./form.css";

export const metadata = {
  title: "Falar com a +VENDAS | Começar uma conversa",
  description: "Conta-nos o que procuras e envia os ficheiros necessários para analisarmos o teu projecto.",
};

const reasons: Record<string,string> = {
  launch: "Quero lançar uma ideia ou negócio.",
  grow: "Quero atrair mais clientes e vender.",
  organize: "Quero organizar a minha operação.",
  explore: "Ainda estou a descobrir o que preciso.",
};

export default async function RequestQuote({ searchParams }: { searchParams: Promise<{ success?: string; error?: string; reason?: string; servico?: string }> }) {
  const params = await searchParams;
  const initialReason = params.reason && reasons[params.reason] ? params.reason : "";
  const services: Record<string,string> = { crm:"CRM e organização comercial", marketing:"Marketing e conteúdos", vendas:"CRM e organização comercial", automacao:"Quero orientação para escolher", analise:"Business Intelligence e relatórios", servicos:"Quero orientação para escolher" };
  const initialService = params.servico ? (services[params.servico] ?? "") : "";
  return <main className="quote-page">
    <header className="quote-nav"><Link href="/" className="quote-logo"><BrandMark className="brand-mark quote-brand-mark" title="+VENDAS"/>+VENDAS</Link><Link href="/solucoes/servicos">← Explorar soluções</Link></header>
    <section className="quote-wrap">
      <div className="quote-intro"><p className="quote-kicker">+VENDAS / PONTO DE PARTIDA</p><h1>Vamos descobrir<br/><em>o que vem a seguir.</em></h1><p>Não é só um pedido de orçamento. É o início de uma conversa para percebermos o teu momento, os teus objectivos e o que faz sentido construir.</p><div className="quote-note"><b>Sem compromisso. Sem respostas erradas.</b><span>Partilha o contexto e, se já tiveres materiais, envia-os para a equipa compreender melhor o projecto.</span></div><div className="quote-steps"><span className="active">01 <b>CONTEXTO</b></span><i/><span>02 <b>NECESSIDADE</b></span><i/><span>03 <b>PRÓXIMO PASSO</b></span></div></div>
      <div className="quote-card">
        {params.success && <p className="quote-alert success" role="status">Recebemos o teu pedido e os ficheiros anexados. A equipa vai analisar o material e preparar o seguimento.</p>}
        {params.error && <p className="quote-alert error" role="alert">{params.error === "upload" ? "Não foi possível carregar um dos ficheiros. Confirma o formato e tenta novamente." : "Não foi possível enviar o pedido. Confirma os campos e os anexos e tenta novamente."}</p>}
        <form action={submitInquiry} className="quote-form" encType="multipart/form-data">
          <p className="quote-form-kicker">PASSO 01 / CONHECER-TE</p>
          <label>Como te podemos chamar? *<input name="full_name" required minLength={2} maxLength={120} placeholder="O teu nome" /></label>
          <label>Qual é o teu email? *<input name="email" type="email" required maxLength={254} placeholder="nome@empresa.com" /></label>
          <label>Telefone (opcional)<input name="phone" type="tel" maxLength={40} placeholder="+244 ..." /></label>
          <label>O que te trouxe até nós? *<select name="reason" required defaultValue={initialReason}><option value="" disabled>Escolhe o teu momento</option><option value="launch">Quero lançar uma ideia ou negócio</option><option value="grow">Quero atrair clientes e vender mais</option><option value="organize">Quero organizar a minha operação</option><option value="explore">Ainda estou a explorar possibilidades</option></select></label>
          <label>Em que podemos ajudar? *<select name="service" required defaultValue={initialService}><option value="" disabled>Escolhe uma área ou pede orientação</option><option>Website ou landing page</option><option>Branding e identidade visual</option><option>Marketing e conteúdos</option><option>CRM e organização comercial</option><option>Business Intelligence e relatórios</option><option>Pacote +VENDAS Start</option><option>Pacote +VENDAS Business</option><option>Pacote +VENDAS Growth</option><option>Quero orientação para escolher</option></select></label>
          <label>Que mudança gostarias de ver no teu negócio? *<textarea name="message" required minLength={10} maxLength={1600} rows={5} placeholder="Conta-nos o desafio, o objectivo, o prazo ou qualquer detalhe importante..."/></label>
          <label className="quote-upload">Documentos de apoio (opcional)
            <input name="attachments" type="file" multiple accept=".pdf,.jpg,.jpeg,.png,.webp,.doc,.docx,.xls,.xlsx,.txt,.zip" />
            <span className="quote-upload-help">Até 5 ficheiros · 3 MB no total · PDF, imagens, Word, Excel, TXT ou ZIP.</span>
          </label>
          <div className="quote-trap" aria-hidden="true"><label>Não preencher<input name="website" tabIndex={-1} autoComplete="off"/></label></div>
          <button type="submit">Enviar pedido e ficheiros <span>↗</span></button>
          <small>Os anexos ficam num espaço privado e só a equipa autorizada da +VENDAS pode consultá-los.</small>
        </form>
      </div>
    </section>
    <footer className="quote-footer"><Link href="/">+VENDAS · Business, Creativity &amp; Technology</Link><span>UMA CONVERSA PODE MUDAR O RUMO.</span></footer>
  </main>;
}
