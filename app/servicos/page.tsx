import Link from "next/link";
import "./servicos.css";

export const metadata = { title: "Serviços | +SALES", description: "Serviços de marketing e organização comercial da +SALES." };

const services = [
  { n: "01", title: "Diagnóstico digital", text: "Analisamos a presença digital, a clareza da oferta e o percurso de contacto para identificar prioridades.", output: "Relatório com recomendações", price: "15.000 Kz" },
  { n: "02", title: "Conteúdo para redes", text: "Planeamento de duas semanas, quatro peças visuais e quatro legendas para aprovação.", output: "Conteúdos prontos para publicar", price: "40.000 Kz" },
  { n: "03", title: "Organização comercial", text: "Estrutura inicial de contactos, etapas de vendas e tarefas de seguimento, com orientação.", output: "CRM organizado e sessão de orientação", price: "50.000 Kz" },
  { n: "04", title: "Página de apresentação", text: "Página responsiva para apresentar a empresa, a oferta e os canais de contacto.", output: "Página conforme o âmbito acordado", price: "Sob orçamento" }
];

export default function ServicesPage() {
  return <main className="sales-services">
    <header className="ss-nav"><Link href="/" className="ss-logo"><span>+</span>SALES</Link><nav className="ss-actions"><Link href="/servicos/novo-contacto">Registar lead</Link><Link href="/servicos/proposta">Criar proposta</Link><Link href="/login">Área de trabalho ↗</Link></nav></header>
    <section className="ss-hero"><p className="ss-kicker">+SALES / SERVIÇOS</p><h1>Marketing e vendas<br/><em>com método.</em></h1><p>Serviços para negócios que precisam de comunicar melhor, organizar contactos e acompanhar oportunidades.</p><a href="#ofertas" className="ss-button">Explorar serviços ↓</a></section>
    <section className="ss-content" id="ofertas"><p className="ss-kicker">OFERTA INICIAL</p><h2>O que podemos entregar</h2><p>Valores indicativos sujeitos a confirmação de âmbito, prazo e disponibilidade. Publicidade e serviços de terceiros não incluídos.</p>
    <div className="ss-grid">{services.map(s=><article key={s.n}><small>{s.n} / SERVIÇO</small><h3>{s.title}</h3><p>{s.text}</p><div className="ss-output">{s.output}</div><strong>{s.price}</strong></article>)}</div></section>
    <section className="ss-content ss-process"><p className="ss-kicker">COMO FUNCIONA</p><h2>Da conversa à entrega</h2><ol><li>Levantamento das necessidades.</li><li>Proposta com âmbito, prazo e valor.</li><li>Execução após aceitação.</li><li>Revisão e entrega dos materiais.</li></ol><p>Os conteúdos são entregues para aprovação. Não prometemos publicação automática nem resultados de vendas garantidos.</p></section>
    <footer className="ss-footer"><Link href="/">← Voltar ao início</Link><span>+SALES · Marketing &amp; vendas</span></footer>
  </main>;
}
