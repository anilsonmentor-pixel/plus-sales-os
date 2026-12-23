"use client";

import BrandMark from "@/app/components/brand-mark";
import Link from "next/link";

const products = [
  { n: "01", title: "CRM e gestão de clientes", text: "Organiza contactos, empresas, oportunidades e o histórico de cada relação comercial.", tag: "CRM" },
  { n: "02", title: "Marketing e geração de procura", text: "Planeia campanhas, conteúdos e acompanhamento de leads num fluxo mais claro.", tag: "MARKETING" },
  { n: "03", title: "Vendas e pipeline", text: "Acompanha negócios, etapas, propostas e tarefas de seguimento.", tag: "VENDAS" },
  { n: "04", title: "Automações e inteligência artificial", text: "Desenha processos assistidos por automações e IA, com revisão humana quando necessária.", tag: "AUTOMAÇÃO + IA" },
  { n: "05", title: "Relatórios e inteligência de negócio", text: "Reúne indicadores operacionais para apoiar decisões e identificar prioridades.", tag: "ANÁLISE" },
  { n: "06", title: "Serviços de crescimento", text: "Estratégia, websites, identidade visual e apoio de marketing para empresas.", tag: "AGÊNCIA" },
];

const faqs = [
  ["Preciso de criar uma conta para conhecer a +VENDAS?", "Não. Podes explorar os serviços e as soluções públicas sem criar uma conta. O acesso é necessário apenas para as áreas privadas da plataforma."],
  ["A +VENDAS é uma agência ou um software?", "É uma operação de crescimento empresarial que combina serviços especializados com ferramentas de organização comercial e gestão."],
  ["Posso contratar apenas um serviço?", "Sim. O âmbito é definido de acordo com a necessidade da empresa e apresentado numa proposta."],
  ["Os módulos apresentados já estão todos activos?", "Nem todas as capacidades estão necessariamente ligadas ou disponíveis. A disponibilidade de cada módulo será indicada com transparência antes da contratação."],
];

export default function LandingClient() {
  return <main className="agency-home hub-home">
    <header className="agency-nav hub-nav">
      <Link href="/" className="agency-brand"><BrandMark className="brand-symbol" />+VENDAS<small>ESTRATÉGIA · MARKETING · TECNOLOGIA</small></Link>
      <nav aria-label="Navegação principal">
        <div className="hub-menu"><a href="/solucoes/servicos">Produtos⌄</a><div className="hub-dropdown"><Link href="/solucoes/crm">CRM e clientes</Link><Link href="/solucoes/marketing">Marketing</Link><Link href="/solucoes/vendas">Vendas e pipeline</Link><Link href="/solucoes/automacao">Automações e IA</Link><Link href="/solucoes/analise">Relatórios</Link></div></div>
        <div className="hub-menu"><a href="/solucoes/pequenas-empresas">Soluções⌄</a><div className="hub-dropdown"><Link href="/solucoes/pequenas-empresas">Pequenas empresas</Link><Link href="/solucoes/equipas-comerciais">Equipas comerciais</Link><Link href="/solucoes/prestadores">Prestadores de serviços</Link></div></div>
        <Link href="/precos">Preços</Link><Link href="/solucoes/automacao">Recursos</Link><Link href="/solucoes/servicos">Sobre</Link>
      </nav>
      <div className="agency-nav-actions"><Link href="/login" className="agency-login">Área privada</Link><Link href="/solicitar-orcamento" className="agency-nav-cta">Pedir demonstração <span>↗</span></Link></div>
    </header>

    <section className="hub-hero">
      <div className="hub-hero-copy">
        <p className="agency-kicker"><i/> CRESCIMENTO EMPRESARIAL, COM MAIS CLAREZA</p>
        <h1>Organiza o teu negócio. <em>Cria procura. Fecha oportunidades.</em></h1>
        <p className="agency-lead">A +VENDAS liga marketing, vendas, clientes e operações para ajudar empresas a trabalhar com mais método e visão.</p>
        <div className="agency-actions"><Link href="/solicitar-orcamento" className="agency-primary">Pedir uma demonstração <b>↗</b></Link><Link href="/solucoes/servicos" className="agency-secondary">Explorar a plataforma <span>→</span></Link></div>
        <p className="hub-hero-note">Site público para conhecer soluções e contactar a equipa. Área privada com autenticação para clientes e administração.</p>
      </div>
      <div className="hub-hero-visual hub-hero-photo">
        <img data-site-image="hero" src="/images/business-documents.webp" alt="Profissional a analisar documentos numa mesa de trabalho" />
        <div className="hub-photo-shade"/>
        <div className="hub-photo-top"><span>+VENDAS / WORKSPACE</span><span>ESTRATÉGIA EM ACÇÃO</span></div>
        <div className="hub-photo-copy"><small>DO PLANEAMENTO À EXECUÇÃO</small><strong>Mais contexto.<br/>Melhores decisões.</strong><span>Marketing · CRM · Vendas · Operações</span></div>
        <div className="hub-photo-float"><small>OPERAÇÃO INTEGRADA</small><b>Uma visão.<br/>Várias frentes.</b><span>Organiza. Acompanha. Evolui.</span></div>
      </div>
    </section>

    <section className="hub-trust"><span>UMA OPERAÇÃO INTEGRADA</span><b>Marketing</b><i/><b>CRM</b><i/><b>Vendas</b><i/><b>Automação</b><i/><b>Dados</b></section>

    <section className="hub-products" id="produtos">
      <div className="hub-section-intro"><p className="agency-kicker"><i/> PLATAFORMA + SERVIÇOS</p><h2>As ferramentas certas para <em>cada etapa do crescimento.</em></h2><p>Começa pela necessidade real da tua empresa. Acrescenta capacidades à medida que a operação evolui.</p></div>
      <div className="hub-product-grid">{products.map(p=><article id={p.tag==="CRM"?"crm":p.tag==="MARKETING"?"marketing":p.tag==="VENDAS"?"vendas":p.tag==="AUTOMAÇÃO + IA"?"automacao":p.tag==="ANÁLISE"?"relatorios":"servicos"} key={p.n}><div className="hub-product-top"><span>{p.n}</span><small>{p.tag}</small></div><h3>{p.title}</h3><p>{p.text}</p><Link href={`/solucoes/${p.tag==="CRM"?"crm":p.tag==="MARKETING"?"marketing":p.tag==="VENDAS"?"vendas":p.tag==="AUTOMAÇÃO + IA"?"automacao":p.tag==="ANÁLISE"?"analise":"servicos"}`}>Saber mais <b>↗</b></Link></article>)}</div>
    </section>

    <section className="hub-feature-band" id="solucoes">
      <div className="hub-feature-copy"><p className="agency-kicker"><i/> SOLUÇÕES PARA EQUIPAS REAIS</p><h2>Menos informação dispersa. <em>Mais trabalho com contexto.</em></h2><p>Uma estrutura para acompanhar a relação com clientes, manter oportunidades visíveis e dar continuidade às tarefas do dia-a-dia.</p><ul><li>Visão partilhada de contactos e empresas</li><li>Pipeline comercial e tarefas de seguimento</li><li>Relatórios para acompanhar o trabalho</li></ul><Link href="/solicitar-orcamento" className="hub-text-link">Falar sobre a tua empresa ↗</Link></div>
      <div className="hub-feature-visual hub-feature-photo"><img data-site-image="team" src="/images/team-collaboration.webp" alt="Equipa a colaborar na análise de um projecto" /><div className="hub-feature-photo-caption"><small>TRABALHO COM CONTEXTO</small><b>Uma equipa alinhada.<br/>Uma operação mais clara.</b></div></div>
    </section>

    <section className="hub-ai-band" id="recursos"><div><p className="agency-kicker"><i/> AUTOMAÇÃO E IA, COM RESPONSABILIDADE</p><h2>Processos mais claros. <em>Equipas mais focadas.</em></h2><p>Explora fluxos de trabalho, assistentes e automações que podem reduzir tarefas repetitivas. Cada função será apresentada como activa apenas quando estiver realmente integrada.</p><Link href="/solucoes/servicos" className="hub-light-link">Conhecer as capacidades ↗</Link></div><div className="hub-ai-cards"><article><span>01</span><b>Captação</b><small>Entrada e organização de pedidos.</small></article><article><span>02</span><b>Seguimento</b><small>Tarefas e lembretes estruturados.</small></article><article><span>03</span><b>Análise</b><small>Informação para apoiar decisões.</small></article></div></section>

    <section className="hub-analytics-band" id="relatorios">
      <div className="hub-analytics-photo"><img data-site-image="analytics" src="/images/business-analytics.webp" alt="Profissional a analisar gráficos e indicadores de negócio" /><span>BUSINESS INTELLIGENCE</span></div>
      <div className="hub-analytics-copy"><p className="agency-kicker"><i/> DADOS PARA DECIDIR</p><h2>Transforma informação em <em>próximos passos.</em></h2><p>Reúne indicadores comerciais e operacionais para compreender o que está a acontecer, identificar prioridades e acompanhar a evolução do negócio.</p><ul><li>Indicadores de contactos e oportunidades</li><li>Acompanhamento de tarefas e execução</li><li>Leitura clara de resultados por período</li></ul><Link href="/dashboard#reports">Explorar a visão geral ↗</Link></div>
    </section>

    <section className="hub-solution-row" id="sobre"><div><p className="agency-kicker"><i/> UMA EXPERIÊNCIA PENSADA PARA NEGÓCIOS</p><h2>Uma plataforma que acompanha <em>o teu modo de trabalhar.</em></h2><p>Desde a primeira conversa até ao acompanhamento de oportunidades, a experiência deve manter a informação acessível e a navegação simples.</p></div><div className="hub-solution-list"><article><b>01</b><span><strong>Pequenas e médias empresas</strong><small>Centraliza relações, tarefas e prioridades.</small></span></article><article><b>02</b><span><strong>Equipas comerciais</strong><small>Acompanha leads, negócios e próximos passos.</small></span></article><article><b>03</b><span><strong>Prestadores de serviços</strong><small>Organiza pedidos, propostas e execução.</small></span></article></div></section>

    <section className="hub-pricing" id="precos"><div><p className="agency-kicker"><i/> PREÇOS E CONTRATAÇÃO</p><h2>Começa pelo que <em>precisas agora.</em></h2><p>Os valores são definidos conforme o módulo, o âmbito e o nível de implementação. Nenhum preço é apresentado como confirmado sem validação comercial.</p></div><div className="hub-price-panel"><div><small>PLATAFORMA</small><b>[PREÇO]</b><span>por plano e módulos seleccionados</span></div><div><small>SERVIÇOS DE AGÊNCIA</small><b>[PREÇO]</b><span>mediante proposta e âmbito</span></div><Link href="/solicitar-orcamento">Pedir proposta personalizada ↗</Link></div></section>

    <section className="hub-faq"><div><p className="agency-kicker"><i/> PERGUNTAS FREQUENTES</p><h2>Antes de <em>começarmos.</em></h2></div><div className="hub-faq-list">{faqs.map(([q,a])=><details key={q}><summary>{q}<span>＋</span></summary><p>{a}</p></details>)}</div></section>

    <section className="hub-final"><div><p className="agency-kicker"><i/> A PRÓXIMA ETAPA COMEÇA COM UMA CONVERSA</p><h2>Vamos tornar o teu negócio <em>mais organizado e preparado para crescer?</em></h2><p>Partilha o teu desafio. A proposta começa por compreender o que realmente precisas.</p></div><Link href="/solicitar-orcamento">Pedir demonstração ↗</Link></section>

    <footer className="agency-footer hub-footer"><div><Link href="/" className="agency-brand"><BrandMark className="brand-symbol" title="+VENDAS"/>+VENDAS<small>ESTRATÉGIA · MARKETING · TECNOLOGIA</small></Link><p>Estratégia, marketing e tecnologia para negócios em Angola.</p></div><div className="hub-footer-col"><b>Produtos</b><a href="/solucoes/crm">CRM</a><a href="/solucoes/marketing">Marketing</a><a href="/solucoes/vendas">Vendas</a><a href="/solucoes/automacao">Automações e IA</a></div><div className="hub-footer-col"><b>Empresa</b><a href="/solucoes/servicos">Sobre</a><Link href="/solucoes/servicos">Serviços</Link><Link href="/solicitar-orcamento">Contacto</Link></div><div className="hub-footer-col"><b>Conta</b><Link href="/login">Entrar</Link><Link href="/solicitar-orcamento">Pedir demonstração</Link></div><small>© {new Date().getFullYear()} +VENDAS · Luanda, Angola</small></footer>
  </main>;
}
