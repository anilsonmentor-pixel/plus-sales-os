import Link from "next/link";

const features = [
  { icon: "◈", title: "CRM comercial", desc: "Organiza contactos, acompanha oportunidades e mantém o histórico dos teus negócios num só lugar.", tone: "coral" },
  { icon: "▤", title: "Pipeline de vendas", desc: "Visualiza em que fase está cada oportunidade: novo contacto, qualificação, proposta ou negociação.", tone: "violet" },
  { icon: "✳", title: "Planeamento de marketing", desc: "Prepara campanhas e conteúdos, organiza canais e acompanha o calendário editorial.", tone: "mint" },
  { icon: "✓", title: "Tarefas e seguimento", desc: "Transforma oportunidades em próximos passos e não deixes contactos importantes sem resposta.", tone: "amber" },
  { icon: "◷", title: "Registo de pagamentos", desc: "Regista pagamentos confirmados e acompanha valores por moeda no painel da empresa.", tone: "blue" },
  { icon: "▦", title: "Visão do negócio", desc: "Consulta indicadores comerciais e vê o estado da atividade da tua equipa num painel.", tone: "pink" },
];

export default function LandingPage() {
  return <main className="landing">
    <header className="landing-nav">
      <Link href="/" className="landing-logo"><span>+</span>SALES <small>OS</small></Link>
      <nav aria-label="Navegação principal">
        <a href="#produto">Produto</a><a href="#funcionalidades">Funcionalidades</a><a href="#como-funciona">Como funciona</a>
      </nav>
      <div className="landing-nav-actions"><Link className="nav-login" href="/login">Entrar</Link><Link className="nav-cta" href="/login">Começar agora <span>↗</span></Link></div>
    </header>

    <section className="landing-hero" id="produto">
      <div className="hero-glow hero-glow-one"/><div className="hero-glow hero-glow-two"/>
      <div className="hero-copy">
        <div className="hero-kicker"><span/> PLATAFORMA DE MARKETING & VENDAS <b>•</b> TUDO NUM SÓ ESPAÇO</div>
        <h1>Menos confusão.<br/><em>Mais crescimento.</em></h1>
        <p className="hero-lead">O +SALES OS ajuda empresas e profissionais a organizar clientes, acompanhar oportunidades e planear o marketing — com uma visão clara do que precisa de acontecer a seguir.</p>
        <div className="hero-actions"><Link href="/login" className="hero-primary">Explorar a plataforma <span>↗</span></Link><a href="#funcionalidades" className="hero-secondary">Conhecer funcionalidades <span>↓</span></a></div>
        <div className="hero-proof"><div className="proof-avatars"><i>+</i><i>S</i><i>OS</i></div><p><b>Uma base de trabalho para o teu negócio</b><br/><span>CRM, tarefas e marketing ligados numa só experiência.</span></p></div>
      </div>
      <div className="hero-visual" aria-label="Pré-visualização ilustrativa do painel +SALES OS">
        <div className="visual-orbit orbit-a"/><div className="visual-orbit orbit-b"/>
        <div className="dashboard-preview">
          <div className="preview-top"><div className="preview-brand"><span>+</span>SALES <small>OS</small></div><div className="preview-dots"><i/><i/><i/></div></div>
          <div className="preview-body">
            <aside className="preview-side"><div className="side-mark">⌂</div><i>◈</i><i>▤</i><i>✳</i><i>✓</i><i>◷</i></aside>
            <div className="preview-main">
              <div className="preview-welcome"><div><small>PAINEL DE CONTROLO</small><h3>Visão geral<span>.</span></h3><p>O teu negócio, num só lugar.</p></div><b>Hoje ↗</b></div>
              <div className="preview-stats"><div><small>LEADS</small><strong>128</strong><i>↗ +12%</i></div><div><small>CONTACTOS</small><strong>846</strong><i>Base CRM</i></div><div><small>OPORTUNIDADES</small><strong>34</strong><i>Em aberto</i></div></div>
              <div className="preview-bottom"><div className="preview-chart"><div className="chart-head"><b>Atividade comercial</b><small>ÚLTIMOS 7 DIAS</small></div><div className="chart-bars"><i/><i/><i/><i/><i/><i/><i/></div><div className="chart-labels"><span>SEG</span><span>TER</span><span>QUA</span><span>QUI</span><span>SEX</span><span>SÁB</span><span>DOM</span></div></div><div className="preview-task"><b>Próximos passos</b><p><i/> Contactar novo lead</p><p><i/> Preparar proposta</p><p><i/> Rever campanha</p></div></div>
            </div>
          </div>
        </div>
        <div className="float-card float-leads"><span>↗</span><div><small>OPORTUNIDADES</small><b>Em movimento</b></div></div>
        <div className="float-card float-check"><span>✓</span><div><small>ORGANIZAÇÃO</small><b>Tudo acompanhado</b></div></div>
      </div>
      <div className="hero-bottomline"><span>01 / UM ESPAÇO DE TRABALHO MAIS CLARO</span><span>FEITO PARA ORGANIZAR. PREPARADO PARA CRESCER. <b>✳</b></span></div>
    </section>

    <section className="landing-intro">
      <div><p className="section-kicker">O QUE É O +SALES OS?</p><h2>O centro de comando<br/>do teu <em>crescimento.</em></h2></div>
      <p>É uma plataforma de gestão comercial e marketing. Em vez de espalhar informação por folhas, mensagens e ferramentas diferentes, reúnes os principais registos e tarefas num único espaço de trabalho.</p>
    </section>

    <section className="landing-features" id="funcionalidades">
      <div className="features-heading"><div><p className="section-kicker">FERRAMENTAS PARA TRABALHAR MELHOR</p><h2>Do primeiro contacto<br/>ao próximo negócio.</h2></div><p>Começa com o essencial. Mantém a operação organizada. Ganha visibilidade sobre o que está a acontecer.</p></div>
      <div className="feature-grid">{features.map((feature, index) => <article className="feature-card" key={feature.title}><div className={"feature-icon "+feature.tone}>{feature.icon}</div><span className="feature-number">0{index+1}</span><h3>{feature.title}</h3><p>{feature.desc}</p><div className="feature-line"/></article>)}</div>
    </section>

    <section className="landing-how" id="como-funciona">
      <div className="how-copy"><p className="section-kicker">SIMPLES NA PRÁTICA</p><h2>Clareza para decidir.<br/><em>Estrutura para agir.</em></h2><p>O +SALES OS foi pensado para centralizar a rotina comercial e dar contexto às decisões do dia a dia.</p><Link href="/login" className="how-link">Entrar no +SALES OS <span>↗</span></Link></div>
      <div className="how-steps"><article><b>01</b><div><h3>Regista</h3><p>Guarda contactos, oportunidades e informação essencial dos clientes.</p></div></article><article><b>02</b><div><h3>Organiza</h3><p>Define tarefas, acompanha etapas e prepara o teu calendário de marketing.</p></div></article><article><b>03</b><div><h3>Acompanha</h3><p>Consulta os indicadores disponíveis e percebe onde concentrar a atenção.</p></div></article></div>
    </section>

    <section className="landing-cta"><div><p className="section-kicker">A TUA OPERAÇÃO, COM MAIS ESTRUTURA</p><h2>Pronto para organizar<br/>o próximo passo?</h2><p>Entra no teu espaço de trabalho ou cria uma conta para começar.</p></div><Link href="/login" className="hero-primary">Começar com +SALES <span>↗</span></Link><div className="cta-orb"/></section>
    <footer className="landing-footer"><Link href="/" className="landing-logo"><span>+</span>SALES <small>OS</small></Link><p>Marketing & crescimento empresarial.</p><div><Link href="/login">Entrar</Link><a href="#produto">Voltar ao topo ↑</a></div><small>© {new Date().getFullYear()} +SALES OS. Todos os direitos reservados.</small></footer>
  </main>;
}
