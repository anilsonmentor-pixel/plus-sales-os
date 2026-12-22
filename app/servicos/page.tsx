import Link from "next/link";
import "./servicos.css";

export const metadata = {
  title: "Soluções | +VENDAS Business, Creativity & Technology",
  description: "Websites, branding, marketing, CRM e business intelligence para pequenas empresas.",
};

const services = [
  { n: "01", title: "Web Studio", text: "Websites empresariais, landing pages e páginas comerciais responsivas, orientadas à apresentação da oferta e à captação de contactos.", output: "Website ou landing page com âmbito e páginas definidos." },
  { n: "02", title: "Branding & Creative Studio", text: "Identidade visual, logótipos, apresentações comerciais e materiais institucionais para uma comunicação consistente.", output: "Sistema visual e materiais acordados." },
  { n: "03", title: "Marketing", text: "Estratégia, planeamento de conteúdos, criação de peças e apoio à gestão manual de campanhas.", output: "Plano de acção e conteúdos para aprovação." },
  { n: "04", title: "CRM Solutions", text: "Organização de contactos, oportunidades, tarefas e processos de acompanhamento comercial.", output: "CRM configurado e orientação de utilização." },
  { n: "05", title: "Business Intelligence", text: "Dashboards e relatórios personalizados para acompanhar indicadores de vendas, marketing e operação.", output: "Dashboard e relatório com métricas acordadas." },
];

const packages = [
  { name: "+VENDAS Start", price: "35.000 Kz", description: "Para começar com uma presença profissional.", items: ["Identidade visual básica", "Página comercial", "Configuração de contactos"] },
  { name: "+VENDAS Business", price: "75.000 Kz", description: "Para apresentar melhor a empresa e organizar oportunidades.", items: ["Website empresarial", "Identidade visual", "Formulário comercial", "Configuração de CRM"], featured: true },
  { name: "+VENDAS Growth", price: "150.000 Kz", description: "Para estruturar presença, vendas e acompanhamento.", items: ["Website empresarial", "CRM personalizado", "Estratégia de marketing", "Materiais comerciais", "Relatório inicial"] },
];

export default function ServicesPage() {
  return <main className="sales-services">
    <header className="ss-nav"><Link href="/" className="ss-logo"><span className="brand-symbol" aria-hidden="true"><i/><b/><em/></span>+VENDAS</Link><nav className="ss-actions"><Link href="/#servicos">Áreas de serviço</Link><Link href="/#pacotes">Pacotes</Link><Link href="/login">Área interna ↗</Link></nav></header>
    <section className="ss-hero"><p className="ss-kicker">+VENDAS / BUSINESS &amp; TECHNOLOGY SOLUTIONS</p><h1>Tecnologia e marketing<br/><em>para fazer avançar.</em></h1><p>Apoiamos pequenas empresas a melhorar a sua presença digital, organizar vendas e acompanhar o desempenho do negócio.</p><a href="#ofertas" className="ss-button">Explorar serviços ↓</a> <Link href="/solicitar-orcamento" className="ss-button">Solicitar orçamento ↗</Link></section>
    <section className="ss-content" id="ofertas"><p className="ss-kicker">AS NOSSAS ÁREAS</p><h2>Serviços empresariais</h2><p>O âmbito, os prazos e os entregáveis são confirmados antes de qualquer trabalho começar.</p>
    <div className="ss-grid">{services.map(s=><article key={s.n}><small>{s.n} / SERVIÇO</small><h3>{s.title}</h3><p>{s.text}</p><div className="ss-output"><b>ENTREGA</b><br/>{s.output}</div><Link href="/solicitar-orcamento" className="ss-service-link">Pedir este serviço ↗</Link></article>)}</div></section>
    <section className="ss-content ss-packages" id="pacotes"><p className="ss-kicker">PACOTES DE LANÇAMENTO</p><h2>Escolhe um ponto de partida</h2><p>Preços iniciais propostos para validação. O valor final depende do âmbito, complexidade, prazo e serviços externos necessários.</p>
    <div className="ss-package-grid">{packages.map(p=><article key={p.name} className={p.featured?"featured":""}><small>{p.featured?"PACOTE MAIS COMPLETO":"PACOTE INICIAL"}</small><h3>{p.name}</h3><strong>{p.price}</strong><p>{p.description}</p><ul>{p.items.map(item=><li key={item}>{item}</li>)}</ul><Link href="/solicitar-orcamento">Solicitar orçamento ↗</Link></article>)}</div></section>
    <section className="ss-content ss-process" id="processo"><p className="ss-kicker">COMO FUNCIONA</p><h2>Da conversa à entrega</h2><ol><li>Levantamento das necessidades e objectivos.</li><li>Proposta com âmbito, entregáveis, prazo e valor.</li><li>Execução após aceitação das condições.</li><li>Revisão, entrega e orientação.</li></ol><p>Os conteúdos são entregues para aprovação. Não prometemos resultados comerciais garantidos nem incluímos custos de publicidade ou serviços externos sem acordo explícito.</p><Link href="/solicitar-orcamento" className="ss-button">Solicitar orçamento ↗</Link></section>
    <footer className="ss-footer"><Link href="/">← Página inicial</Link><span>+VENDAS · Business &amp; Technology Solutions</span></footer>
  </main>;
}
