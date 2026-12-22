"use client";

import Link from "next/link";
import { useState } from "react";

const goals = [
  { id: "leads", label: "Conquistar mais clientes", icon: "↗", reply: "Vamos começar pela captação. O +SALES OS permite centralizar os contactos e acompanhar cada oportunidade no CRM, para não perderes o fio à conversa.", next: "Regista cada potencial cliente, acompanha o estado do contacto e define o próximo passo." },
  { id: "sales", label: "Organizar as minhas vendas", icon: "◫", reply: "O primeiro passo é dar visibilidade ao processo comercial. O CRM e o pipeline ajudam-te a perceber quem está em contacto, quem precisa de proposta e o que exige seguimento.", next: "Organiza as oportunidades por etapa e mantém as tarefas de seguimento visíveis." },
  { id: "marketing", label: "Planear o marketing", icon: "✳", reply: "Boa escolha. O calendário de marketing ajuda-te a organizar ideias, campanhas, canais e datas num só lugar. Podes preparar o trabalho antes de publicar.", next: "Planeia os conteúdos, define o canal e acompanha o estado de cada peça." },
  { id: "overview", label: "Ter controlo do negócio", icon: "▥", reply: "Ter informação dispersa torna as decisões mais difíceis. O painel reúne os indicadores disponíveis e ajuda-te a acompanhar contactos, oportunidades, tarefas e registos.", next: "Mantém os dados atualizados e consulta o painel para decidir o próximo movimento." },
];

const modules = [
  { id: "crm", label: "CRM", number: "01", title: "Cada contacto tem contexto.", desc: "Centraliza os dados essenciais, acompanha o estado dos contactos e mantém o histórico comercial organizado.", detail: "Contactos · Estado · Informação do cliente", color: "coral", icon: "◈" },
  { id: "pipeline", label: "Pipeline", number: "02", title: "Vê o negócio a avançar.", desc: "Organiza oportunidades por etapa e identifica o que precisa de atenção em cada momento.", detail: "Oportunidades · Etapas · Seguimento", color: "violet", icon: "▤" },
  { id: "marketing", label: "Marketing", number: "03", title: "Sai da ideia para o plano.", desc: "Prepara campanhas e conteúdos, escolhe canais e acompanha o calendário editorial.", detail: "Campanhas · Canais · Calendário", color: "mint", icon: "✳" },
  { id: "tasks", label: "Tarefas", number: "04", title: "Transforma intenção em ação.", desc: "Regista próximos passos e acompanha tarefas para manter a operação em movimento.", detail: "Prioridades · Prazos · Acompanhamento", color: "amber", icon: "✓" },
];

export default function LandingClient() {
  const [goal, setGoal] = useState<string | null>(null);
  const [custom, setCustom] = useState("");
  const [customReply, setCustomReply] = useState("");
  const [activeModule, setActiveModule] = useState("crm");
  const active = modules.find((item) => item.id === activeModule) ?? modules[0];
  const selectedGoal = goals.find((item) => item.id === goal);

  function sendCustom() {
    if (!custom.trim()) return;
    setCustomReply("Obrigado por partilhares. O +SALES OS é um espaço de organização comercial e marketing. Podes começar por registar essa necessidade como tarefa e estruturar os contactos ou campanhas relacionados. Explora as áreas abaixo para veres o que já está disponível.");
    setGoal(null);
  }

  return <main className="experience">
    <header className="xp-nav">
      <Link href="/" className="xp-logo"><span>+</span>SALES<small>OS</small></Link>
      <nav aria-label="Navegação principal"><a href="#plataforma">Plataforma</a><a href="#experiencia">Experimentar</a><a href="#funcionalidades">Funcionalidades</a></nav>
      <div className="xp-nav-actions"><Link href="/login" className="xp-login">Entrar</Link><Link href="/login" className="xp-nav-cta">Aceder à plataforma <span>↗</span></Link></div>
    </header>

    <section className="xp-hero" id="plataforma">
      <div className="xp-noise"/>
      <div className="xp-hero-copy">
        <div className="xp-eyebrow"><i/> UMA NOVA FORMA DE GERIR MARKETING E VENDAS</div>
        <h1>O teu negócio.<br/><em>Em movimento.</em></h1>
        <p className="xp-lead">Menos ferramentas dispersas. Mais clareza sobre clientes, oportunidades e o trabalho que faz o negócio avançar.</p>
        <div className="xp-hero-actions"><a href="#experiencia" className="xp-button-primary">Experimentar agora <span>↓</span></a><Link href="/login" className="xp-button-quiet">Entrar na plataforma <span>↗</span></Link></div>
        <div className="xp-trust-line"><span className="xp-pulse"/> CRM <b>·</b> VENDAS <b>·</b> MARKETING <b>·</b> OPERAÇÃO</div>
      </div>

      <div className="xp-guide-wrap" id="experiencia">
        <div className="xp-guide-glow"/>
        <div className="xp-guide">
          <div className="xp-guide-head">
            <div className="xp-guide-avatar"><span>+</span></div>
            <div className="xp-guide-name"><b>Guia +SALES</b><small><i/> Assistente interativo</small></div>
            <span className="xp-guide-tag">EXPERIÊNCIA</span>
          </div>
          <div className="xp-chat">
            <div className="xp-chat-date">A TUA PRÓXIMA ETAPA COMEÇA AQUI</div>
            <div className="xp-message assistant"><span className="xp-mini-avatar">+</span><div><small>GUIA +SALES</small><p>Olá! 👋 Vamos descobrir como podes organizar melhor o teu negócio. O que gostarias de melhorar primeiro?</p></div></div>
            {!goal && !customReply && <div className="xp-choices">{goals.map((item) => <button key={item.id} onClick={() => setGoal(item.id)}><span>{item.icon}</span>{item.label}<b>↗</b></button>)}</div>}
            {selectedGoal && <><div className="xp-message user"><p>{selectedGoal.label}</p></div><div className="xp-message assistant"><span className="xp-mini-avatar">+</span><div><small>GUIA +SALES</small><p>{selectedGoal.reply}</p><div className="xp-next-step"><b>UM BOM PRÓXIMO PASSO</b><span>{selectedGoal.next}</span></div></div></div><div className="xp-chat-actions"><a href="#funcionalidades">Explorar esta área <span>↗</span></a><button onClick={() => setGoal(null)}>Começar de novo ↺</button></div></>}
            {customReply && <><div className="xp-message user"><p>{custom}</p></div><div className="xp-message assistant"><span className="xp-mini-avatar">+</span><div><small>GUIA +SALES</small><p>{customReply}</p></div></div><div className="xp-chat-actions"><button onClick={() => {setCustom("");setCustomReply("");}}>Nova conversa ↺</button></div></>}
          </div>
          {!selectedGoal && !customReply && <form className="xp-chat-input" onSubmit={(event) => {event.preventDefault();sendCustom();}}><input value={custom} onChange={(event) => setCustom(event.target.value)} placeholder="Ou escreve o teu desafio..." aria-label="Escreve o teu desafio"/><button type="submit" aria-label="Enviar mensagem" disabled={!custom.trim()}>↑</button></form>}
          <div className="xp-guide-foot"><span>✦</span> Demonstração interativa · Sem ligação a IA externa</div>
        </div>
        <div className="xp-float xp-float-top"><span>↗</span><div><small>FOCO</small><b>Próximo passo claro</b></div></div>
        <div className="xp-float xp-float-bottom"><span>✳</span><div><small>ORGANIZAÇÃO</small><b>Tudo no mesmo espaço</b></div></div>
      </div>
      <div className="xp-hero-bottom"><span>01 — CONHECE O TEU NOVO ESPAÇO DE TRABALHO</span><span>FEITO PARA FAZER ACONTECER <b>✳</b></span></div>
    </section>

    <section className="xp-manifesto">
      <div><p className="xp-section-label">NÃO É SÓ MAIS UM PAINEL</p><h2>É onde a tua<br/><em>operação ganha ritmo.</em></h2></div>
      <p>O +SALES OS junta as peças essenciais da rotina comercial e de marketing. Regista o que acontece, organiza o que vem a seguir e acompanha o trabalho sem saltar entre ferramentas.</p>
      <div className="xp-manifesto-mark">+</div>
    </section>

    <section className="xp-product" id="funcionalidades">
      <div className="xp-product-heading"><div><p className="xp-section-label">UM SISTEMA. VÁRIAS FRENTES.</p><h2>Explora o que podes<br/><em>pôr em movimento.</em></h2></div><p>Seleciona uma área e descobre como ela encaixa na tua operação.</p></div>
      <div className="xp-product-layout">
        <div className="xp-module-tabs">{modules.map((item) => <button key={item.id} className={activeModule===item.id?"active":""} onClick={() => setActiveModule(item.id)}><span>{item.number}</span><b>{item.label}</b><i>↗</i></button>)}</div>
        <div className={"xp-module-showcase "+active.color}>
          <div className="xp-module-orb"/>
          <div className="xp-module-top"><span>+SALES OS / {active.label.toUpperCase()}</span><b>ÁREA {active.number}</b></div>
          <div className="xp-module-icon">{active.icon}</div>
          <h3>{active.title}</h3><p>{active.desc}</p>
          <div className="xp-module-detail"><span>INCLUI</span><b>{active.detail}</b></div>
          <div className="xp-module-watermark">{active.number}</div>
        </div>
      </div>
      <p className="xp-honesty-note">As funcionalidades apresentadas correspondem às áreas atualmente disponíveis no produto. Algumas integrações e automatizações poderão ser adicionadas em versões futuras.</p>
    </section>

    <section className="xp-flow">
      <div className="xp-flow-copy"><p className="xp-section-label">UMA ROTINA MAIS CLARA</p><h2>Da primeira conversa<br/>à próxima <em>conquista.</em></h2><p>Não precisas de transformar tudo num dia. Começa pelo essencial e constrói uma operação mais organizada, passo a passo.</p><Link href="/login">Entrar no meu espaço <span>↗</span></Link></div>
      <div className="xp-flow-list"><article><span>01</span><div><b>Regista</b><p>Guarda contactos e oportunidades com a informação importante.</p></div><i>◈</i></article><article><span>02</span><div><b>Organiza</b><p>Define etapas, tarefas e o plano das tuas campanhas.</p></div><i>▤</i></article><article><span>03</span><div><b>Acompanha</b><p>Consulta os registos e decide onde concentrar a atenção.</p></div><i>↗</i></article></div>
    </section>

    <section className="xp-final-cta"><div className="xp-cta-orbit"/><p className="xp-section-label">O PRÓXIMO PASSO É TEU</p><h2>Menos dispersão.<br/><em>Mais negócio em movimento.</em></h2><p>Entra no +SALES OS e dá estrutura à tua rotina comercial.</p><Link href="/login">Aceder ao +SALES OS <span>↗</span></Link></section>
    <footer className="xp-footer"><Link href="/" className="xp-logo"><span>+</span>SALES<small>OS</small></Link><p>Marketing, vendas e crescimento empresarial.</p><div><Link href="/login">Entrar</Link><a href="#plataforma">Voltar ao topo ↑</a></div><small>© {new Date().getFullYear()} +SALES OS. Todos os direitos reservados.</small></footer>
  </main>;
}
