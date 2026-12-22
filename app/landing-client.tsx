"use client";

import Link from "next/link";

const services = [
  { number: "01", title: "Web Studio", tag: "PRESENÇA DIGITAL", description: "Websites empresariais, landing pages e páginas comerciais responsivas.", deliverable: "Website pronto para apresentar a tua empresa." },
  { number: "02", title: "Branding", tag: "IDENTIDADE VISUAL", description: "Logótipos, sistemas visuais, apresentações e materiais institucionais.", deliverable: "Identidade coerente e kit de comunicação." },
  { number: "03", title: "Marketing", tag: "AQUISIÇÃO E CONTEÚDO", description: "Estratégia, planeamento editorial, criativos e apoio à gestão manual de campanhas.", deliverable: "Plano de marketing e materiais para aprovação." },
  { number: "04", title: "CRM Solutions", tag: "ORGANIZAÇÃO COMERCIAL", description: "Estruturação de contactos, oportunidades, tarefas e processos de seguimento.", deliverable: "Processo comercial organizado." },
  { number: "05", title: "Business Intelligence", tag: "DADOS E DECISÃO", description: "Dashboards e relatórios para acompanhar vendas, operações e marketing.", deliverable: "Painel de indicadores definido com a empresa." },
];

const packages = [
  { name: "+SALES Start", price: "35.000 Kz", summary: "Para começar com uma presença profissional.", items: ["Identidade visual básica", "Página comercial", "Configuração de contactos"] },
  { name: "+SALES Business", price: "75.000 Kz", summary: "Para apresentar melhor a empresa e organizar oportunidades.", items: ["Website empresarial", "Identidade visual", "Formulário comercial", "Configuração inicial de CRM"], featured: true },
  { name: "+SALES Growth", price: "150.000 Kz", summary: "Para estruturar presença, vendas e acompanhamento.", items: ["Website empresarial", "CRM personalizado", "Estratégia de marketing", "Materiais comerciais", "Relatório inicial"] },
];

export default function LandingClient() {
  return <main className="agency-home">
    <header className="agency-nav">
      <Link href="/" className="agency-brand"><span>+</span>SALES<small>BUSINESS &amp; TECHNOLOGY SOLUTIONS</small></Link>
      <nav><a href="#servicos">Serviços</a><a href="#pacotes">Pacotes</a><a href="#metodo">Como trabalhamos</a><Link href="/servicos">Visão geral</Link></nav>
      <Link href="/login" className="agency-nav-cta">Área interna <span>↗</span></Link>
    </header>

    <section className="agency-hero">
      <div className="agency-hero-copy">
        <p className="agency-kicker"><i/> TECNOLOGIA · MARKETING · OPERAÇÕES</p>
        <h1>Fazemos o teu negócio avançar<span>.</span></h1>
        <p className="agency-lead">Ajudamos pequenas empresas a construir uma presença digital profissional, organizar o processo comercial e tomar decisões com mais clareza.</p>
        <div className="agency-actions"><Link href="/servicos" className="agency-primary">Conhecer os serviços <b>↗</b></Link><Link href="/solicitar-orcamento" className="agency-secondary">Pedir orçamento</Link><a href="#pacotes" className="agency-secondary">Ver pacotes e valores ↓</a></div>
        <div className="agency-proof"><b>+SALES</b><span>BUSINESS &amp; TECHNOLOGY SOLUTIONS</span><i/></div>
      </div>
      <div className="agency-hero-art">
        <div className="agency-art-top"><span>O TEU NEGÓCIO, MAIS ORGANIZADO</span><b>01 / 03</b></div>
        <div className="agency-art-main"><small>DA ESTRATÉGIA À EXECUÇÃO</small><strong>Presença.<br/>Processo.<br/><em>Crescimento.</em></strong><div className="agency-art-lines"><i/><i/><i/></div></div>
        <div className="agency-art-bottom"><span>WEB STUDIO</span><span>CREATIVE STUDIO</span><span>CRM SOLUTIONS</span></div>
      </div>
    </section>

    <section className="agency-trust"><b>UM PARCEIRO PARA A EVOLUÇÃO DIGITAL</b><span/> WEB DESIGN <span/> BRANDING <span/> MARKETING <span/> CRM <span/> ANALYTICS</section>

    <section className="agency-section" id="servicos">
      <div className="agency-section-head"><div><p className="agency-kicker"><i/> O QUE FAZEMOS</p><h2>Soluções práticas.<br/><em>Entregas claras.</em></h2></div><p>Começamos pelo problema real da empresa e definimos um âmbito de trabalho que faça sentido para os seus recursos e objectivos.</p></div>
      <div className="agency-services">{services.map(service=><article key={service.number}><div className="agency-service-top"><span>{service.number}</span><small>{service.tag}</small></div><h3>{service.title}</h3><p>{service.description}</p><div className="agency-deliverable"><b>ENTREGA</b>{service.deliverable}</div><Link href="/servicos">Explorar serviço ↗</Link></article>)}</div>
    </section>

    <section className="agency-pricing" id="pacotes">
      <div className="agency-section-head"><div><p className="agency-kicker"><i/> PACOTES DE LANÇAMENTO</p><h2>Um ponto de partida<br/><em>para cada fase.</em></h2></div><p>Valores iniciais propostos para validação no mercado. O preço final depende do âmbito, dos conteúdos, dos prazos e de serviços de terceiros.</p></div>
      <div className="agency-packages">{packages.map(pkg=><article key={pkg.name} className={pkg.featured?"featured":""}><small>{pkg.featured?"MAIS COMPLETO":"PACOTE DE SERVIÇOS"}</small><h3>{pkg.name}</h3><strong>{pkg.price}</strong><p>{pkg.summary}</p><ul>{pkg.items.map(item=><li key={item}>{item}</li>)}</ul><Link href="/servicos">Consultar âmbito ↗</Link></article>)}</div>
    </section>

    <section className="agency-method" id="metodo"><div><p className="agency-kicker"><i/> COMO TRABALHAMOS</p><h2>Clareza antes de começar.<br/><em>Responsabilidade até entregar.</em></h2><p>Alinhamos objectivos, definimos entregáveis e confirmamos o investimento antes de iniciar. Cada etapa é acompanhada com comunicação directa e validação do cliente.</p></div><ol><li><b>01</b><span><strong>Diagnóstico</strong><small>Percebemos a necessidade e o contexto do negócio.</small></span></li><li><b>02</b><span><strong>Proposta</strong><small>Definimos âmbito, prazo, preço e condições.</small></span></li><li><b>03</b><span><strong>Execução</strong><small>Desenvolvemos e partilhamos o trabalho para revisão.</small></span></li><li><b>04</b><span><strong>Entrega</strong><small>Entregamos os materiais e orientamos a utilização.</small></span></li></ol></section>

    <section className="agency-case"><div><p className="agency-kicker"><i/> PROJECTO-PILOTO</p><h2>AFA Languages</h2><p>Um projecto do ecossistema +SALES que pode servir para demonstrar, com autorização, processos de presença digital, captação de contactos e organização comercial. Os resultados só serão comunicados depois de medidos.</p></div><span>CASO EM DESENVOLVIMENTO</span></section>

    <section className="agency-final"><div><p className="agency-kicker"><i/> PRÓXIMO PASSO</p><h2>Vamos definir o que<br/><em>o teu negócio precisa.</em></h2><p>Consulta os serviços e prepara uma conversa com a +SALES.</p></div><Link href="/solicitar-orcamento">Solicitar orçamento ↗</Link></section>
    <footer className="agency-footer"><Link href="/" className="agency-brand"><span>+</span>SALES<small>BUSINESS &amp; TECHNOLOGY SOLUTIONS</small></Link><p>Tecnologia e marketing para negócios em evolução.</p><div><Link href="/servicos">Serviços</Link><Link href="/login">Área interna</Link></div><small>© {new Date().getFullYear()} +SALES</small></footer>
  </main>;
}
