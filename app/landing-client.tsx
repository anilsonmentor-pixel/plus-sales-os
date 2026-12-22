"use client";

import Link from "next/link";

const services = [
  { number: "01", title: "Web Studio", tag: "PRESENÇA DIGITAL", description: "Websites empresariais, landing pages e páginas comerciais responsivas.", deliverable: "Uma presença digital que trabalha pela tua marca." },
  { number: "02", title: "Branding", tag: "IDENTIDADE VISUAL", description: "Logótipos, sistemas visuais, apresentações e materiais institucionais.", deliverable: "Uma identidade reconhecível e consistente." },
  { number: "03", title: "Marketing", tag: "ATENÇÃO E AQUISIÇÃO", description: "Estratégia, planeamento editorial, criativos e apoio à gestão de campanhas.", deliverable: "Um plano de comunicação com intenção." },
  { number: "04", title: "CRM Solutions", tag: "INTELIGÊNCIA COMERCIAL", description: "Contactos, oportunidades, tarefas e processos de seguimento organizados.", deliverable: "Uma operação comercial com contexto." },
  { number: "05", title: "Business Intelligence", tag: "DADOS E DECISÃO", description: "Dashboards e relatórios para acompanhar vendas, operações e marketing.", deliverable: "Indicadores para decidir com clareza." },
];

const packages = [
  { name: "+VENDAS Start", price: "35.000 Kz", summary: "Para começar com uma presença profissional.", items: ["Identidade visual básica", "Página comercial", "Configuração de contactos"] },
  { name: "+VENDAS Business", price: "75.000 Kz", summary: "Para apresentar melhor a empresa e organizar oportunidades.", items: ["Website empresarial", "Identidade visual", "Formulário comercial", "Configuração inicial de CRM"], featured: true },
  { name: "+VENDAS Growth", price: "150.000 Kz", summary: "Para estruturar presença, vendas e acompanhamento.", items: ["Website empresarial", "CRM personalizado", "Estratégia de marketing", "Materiais comerciais", "Relatório inicial"] },
];

export default function LandingClient() {
  return <main className="agency-home">
    <header className="agency-nav">
      <Link href="/" className="agency-brand"><span className="brand-symbol" aria-hidden="true"><i/><b/><em/></span>+VENDAS<small>BUSINESS · CREATIVITY · TECHNOLOGY</small></Link>
      <nav><a href="#servicos">O que fazemos</a><a href="#pacotes">Soluções</a><a href="#metodo">A experiência</a></nav>
      <div className="agency-nav-actions"><Link href="/login" className="agency-login">Entrar <span>↗</span></Link><Link href="/solicitar-orcamento" className="agency-nav-cta">Começar uma conversa <span>↗</span></Link></div>
    </header>

    <section className="agency-hero">
      <div className="agency-hero-copy">
        <p className="agency-kicker"><i/> IDEIAS EM MOVIMENTO. NEGÓCIOS EM EVOLUÇÃO.</p>
        <h1>O futuro do teu negócio começa <span>em movimento.</span></h1>
        <p className="agency-lead">Transformamos desafios empresariais em experiências digitais, marcas memoráveis e operações comerciais mais inteligentes.</p>
        <div className="agency-actions"><Link href="#descobrir" className="agency-primary">Descobrir o meu próximo passo <b>↗</b></Link><Link href="/servicos" className="agency-secondary">Explorar soluções <span>→</span></Link></div>
        <div className="agency-proof"><span className="proof-orbit">✳</span><div><b>Estratégia + Criatividade + Tecnologia</b><small>Uma só direcção: fazer avançar.</small></div></div>
      </div>
      <div className="agency-universe enterprise-visual" aria-label="Painel ilustrativo de estratégia e operações empresariais">
        <div className="enterprise-top"><span>VISÃO GERAL</span><span>+VENDAS / WORKSPACE</span><i>●</i></div>
        <div className="enterprise-heading"><div><small>PAINEL DE CRESCIMENTO</small><strong>Negócio em perspectiva.</strong></div><span>ÚLTIMOS 30 DIAS⌄</span></div>
        <div className="enterprise-metrics">
          <article><small>OPORTUNIDADES</small><strong>Pipeline</strong><b>Organizado</b><i>↗</i></article>
          <article><small>OPERAÇÕES</small><strong>Processos</strong><b>Estruturados</b><i>↗</i></article>
          <article><small>INTELIGÊNCIA</small><strong>Decisões</strong><b>Orientadas por dados</b><i>↗</i></article>
        </div>
        <div className="enterprise-bottom"><div><small>DA ESTRATÉGIA À EXECUÇÃO</small><strong>Clareza em cada etapa.</strong></div><div className="enterprise-bars"><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/></div></div>
        <div className="enterprise-caption"><span>ESTRATÉGIA</span><b>—</b><span>TECNOLOGIA</span><b>—</b><span>RESULTADOS</span></div>
      </div>
    </section>

    <div className="agency-spectrum"><span>CLAREZA</span><i/><span>CRIATIVIDADE</span><i/><span>TECNOLOGIA</span><i/><span>CRESCIMENTO</span><i/><span>IMPACTO</span></div>

    <section className="agency-discovery" id="descobrir">
      <div className="discovery-heading"><p className="agency-kicker"><i/> PRIMEIRO, CONTA-NOS</p><h2>O que te trouxe<br/>até <em>aqui?</em></h2><p>Não precisas de ter tudo decidido. Escolhe o que melhor descreve o teu momento — vamos encontrar o caminho contigo.</p></div>
      <div className="discovery-choices">
        <Link href="/solicitar-orcamento?reason=launch" className="discovery-choice choice-coral"><span>01 / COMEÇAR</span><strong>Quero lançar uma ideia ou negócio.</strong><small>Dar forma a uma ideia e entrar no mercado. <b>↗</b></small></Link>
        <Link href="/solicitar-orcamento?reason=grow" className="discovery-choice choice-violet"><span>02 / CRESCER</span><strong>Quero atrair mais clientes e vender.</strong><small>Transformar atenção em oportunidades. <b>↗</b></small></Link>
        <Link href="/solicitar-orcamento?reason=organize" className="discovery-choice choice-lime"><span>03 / ORGANIZAR</span><strong>Quero pôr a minha operação em ordem.</strong><small>Processos, CRM e dados sob controlo. <b>↗</b></small></Link>
        <Link href="/solicitar-orcamento?reason=explore" className="discovery-choice choice-blue"><span>04 / EXPLORAR</span><strong>Ainda estou a descobrir o que preciso.</strong><small>Vamos começar pela conversa certa. <b>↗</b></small></Link>
      </div>
    </section>

    <section className="agency-section" id="servicos">
      <div className="agency-section-head"><div><p className="agency-kicker"><i/> O NOSSO UNIVERSO</p><h2>Ferramentas para<br/><em>mover o impossível.</em></h2></div><p>Do primeiro conceito à operação diária, ligamos competências diferentes para resolver problemas reais de negócio.</p></div>
      <div className="agency-services">{services.map(service=><article key={service.number}><div className="agency-service-top"><span>{service.number}</span><small>{service.tag}</small></div><h3>{service.title}</h3><p>{service.description}</p><div className="agency-deliverable"><b>O QUE MUDA</b>{service.deliverable}</div><Link href="/servicos">Descobrir serviço ↗</Link></article>)}</div>
    </section>

    <section className="agency-pricing" id="pacotes">
      <div className="agency-section-head"><div><p className="agency-kicker"><i/> PONTOS DE PARTIDA</p><h2>Escolhe o teu<br/><em>ritmo de evolução.</em></h2></div><p>Pacotes iniciais propostos para validação. O valor final depende do âmbito, conteúdos, prazos e serviços de terceiros.</p></div>
      <div className="agency-packages">{packages.map(pkg=><article key={pkg.name} className={pkg.featured?"featured":""}><small>{pkg.featured?"A ESCOLHA EQUILIBRADA":"SOLUÇÃO DE ARRANQUE"}</small><h3>{pkg.name}</h3><strong>{pkg.price}</strong><p>{pkg.summary}</p><ul>{pkg.items.map(item=><li key={item}>{item}</li>)}</ul><Link href="/solicitar-orcamento">Construir a minha solução ↗</Link></article>)}</div>
    </section>

    <section className="agency-method" id="metodo"><div><p className="agency-kicker"><i/> A EXPERIÊNCIA +VENDAS</p><h2>Uma jornada clara.<br/><em>Do primeiro olá à entrega.</em></h2><p>Não te atiramos para um formulário sem contexto. Primeiro compreendemos o teu momento, depois alinhamos objectivos e só então desenhamos uma proposta.</p></div><ol><li><b>01</b><span><strong>Descoberta</strong><small>Ouvimos o que procuras e o que está a travar o teu negócio.</small></span></li><li><b>02</b><span><strong>Direcção</strong><small>Escolhemos contigo a solução e definimos o resultado esperado.</small></span></li><li><b>03</b><span><strong>Criação</strong><small>Desenvolvemos, partilhamos e refinamos o trabalho.</small></span></li><li><b>04</b><span><strong>Evolução</strong><small>Entregamos com clareza e preparamos o próximo passo.</small></span></li></ol></section>

    <section className="agency-case"><div><p className="agency-kicker"><i/> PROJECTO-PILOTO</p><h2>AFA Languages</h2><p>Um projecto do ecossistema +VENDAS em desenvolvimento. Os resultados só serão comunicados depois de medidos e com autorização.</p></div><span>EM DESENVOLVIMENTO</span></section>

    <section className="agency-final"><div><p className="agency-kicker"><i/> A TUA PRÓXIMA IDEIA COMEÇA AQUI</p><h2>O que podemos<br/><em>construir juntos?</em></h2><p>Conta-nos onde estás. A próxima etapa começa com uma boa pergunta.</p></div><Link href="/solicitar-orcamento">Iniciar experiência ↗</Link></section>
    <footer className="agency-footer"><Link href="/" className="agency-brand"><span className="brand-symbol" aria-hidden="true"><i/><b/><em/></span>+VENDAS<small>BUSINESS · CREATIVITY · TECHNOLOGY</small></Link><p>Ideias em movimento. Negócios em evolução.</p><div><Link href="/servicos">Soluções</Link><Link href="/login">Área interna</Link></div><small>© {new Date().getFullYear()} +VENDAS · Luanda, Angola</small></footer>
  </main>;
}
