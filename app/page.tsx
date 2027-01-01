import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { PublicNav, PublicFooter } from "@/app/components/public-site";
import PublicAiPet from "@/app/components/public-ai-pet";

const modules = [
  ["↗","CRM e vendas","Organiza contactos, oportunidades, etapas comerciais e seguimentos."],
  ["◷","Marketing","Planeia conteúdos e acompanha o calendário editorial da equipa."],
  ["▣","Projectos e tarefas","Acompanha entregáveis, responsáveis, estados e prazos."],
  ["▤","Relatórios","Consulta indicadores derivados da actividade registada."],
];
export default async function HomePage(){
  const { data: publication } = await (await createClient()).from("site_publications").select("content").eq("key","home").maybeSingle();
  const h = publication?.content ?? {};
  const image = typeof h.image === "string" && /^https:\/\//.test(h.image) ? h.image : "https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=1600&q=88";
  return <main className="sm-public">
    <PublicNav/>
    <section className="sm-public-hero">
      <div className="sm-public-hero-copy">
        <span className="sm-public-eyebrow">{h.eyebrow || "Gestão empresarial · Sellmore OS"}</span>
        <h1>{h.title || "O teu negócio."}<br/><span>{h.subtitle || "Em movimento."}</span></h1>
        <p>{h.description || "Clientes, vendas, marketing, projectos e informação organizados num espaço de trabalho. O Sellmore ajuda a equipa a acompanhar a operação sem perder o fio à meada."}</p>
        <div className="sm-public-actions"><Link className="sm-public-cta" href="/login">Entrar no Sellmore <span>→</span></Link><Link className="sm-public-secondary" href="/plataforma">Explorar a plataforma</Link></div>
        <div className="sm-public-hero-note"><b>Um workspace por organização</b><span>·</span><span>Controlo de acesso por utilizador</span></div>
      </div>
      <div className="sm-public-hero-art">
        <img className="sm-public-photo-main" src={image} alt="Equipa a colaborar em ambiente profissional"/>
        <img className="sm-public-photo-small" src="https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1400&q=88" alt="Análise de dados empresariais"/>
        <img className="sm-public-photo-small" src="/illustrations/growth.webp" alt="Crescimento comercial"/>
        <div className="sm-public-orbit-label">Operação conectada<small>CRM · Projectos · Relatórios</small></div>
      </div>
    </section>
    <div className="sm-public-ticker" aria-label="Áreas do Sellmore"><div className="sm-public-ticker-track">{Array.from({length:2}).map((_,i)=><span key={i}>CRM <b>✳</b> VENDAS <b>✳</b> MARKETING <b>✳</b> PROJECTOS <b>✳</b> TAREFAS <b>✳</b> RELATÓRIOS <b>✳</b> OPERAÇÕES <b>✳</b></span>)}</div></div>
    <section className="sm-public-section">
      <div className="sm-public-section-head"><span className="sm-public-eyebrow">Uma visão mais clara</span><h2>Menos dispersão.<br/>Mais ligação entre tarefas.</h2><p>O Sellmore reúne os principais registos do trabalho diário para que a equipa acompanhe o percurso comercial e operacional a partir de um só workspace.</p></div>
      <div className="sm-public-modules">{modules.map(([icon,title,body])=><article className="sm-public-module" key={title}><span className="sm-public-module-icon">{icon}</span><h3>{title}</h3><p>{body}</p></article>)}</div>
    </section>
    <section className="sm-public-image-band"><div className="sm-public-image-grid"><article className="sm-public-image-card"><img src="/illustrations/business.webp" alt="Planeamento empresarial"/><h3>Planeamento empresarial</h3></article>
      <article className="sm-public-image-card"><img src="https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=1600&q=88" alt="Documentos empresariais organizados sobre uma secretária"/><div><h3>Do primeiro contacto à proposta</h3><p>Regista oportunidades e acompanha a evolução comercial.</p></div></article>
      <div className="sm-public-image-stack">
        <article className="sm-public-image-card"><img src="https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1400&q=88" alt="Painel de análise empresarial"/><div><h3>Dados com contexto</h3><p>Indicadores baseados nos registos existentes.</p></div></article>
        <article className="sm-public-image-card"><img src="https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=1600&q=88" alt="Equipa a trabalhar em conjunto"/><div><h3>Trabalho coordenado</h3><p>Projectos, tarefas e entregáveis acompanhados.</p></div></article>
      </div>
    </div></section>
    <section className="sm-public-section sm-public-demo">
      <div className="sm-public-demo-copy"><span className="sm-public-eyebrow">Conhece o assistente</span><h2>Uma conversa para descobrir o sistema.</h2><p>Experimenta o pet de demonstração no canto do ecrã. Ele apresenta respostas pré-programadas sobre os módulos e explica o que já está disponível.</p><p><b>Nota:</b> a conversa é simulada e não representa um serviço de IA ligado a uma conta ou a dados reais.</p><Link className="sm-public-cta" href="/plataforma">Ver o que existe hoje <span>→</span></Link></div>
      <div className="sm-public-demo-card"><header><span>✦</span><b>Assistente Sellmore · demonstração</b></header><p>Como posso organizar os meus contactos?</p><p>O CRM permite registar contactos, acompanhar oportunidades e criar tarefas de seguimento.</p><p>As redes sociais já estão ligadas?</p><p>O calendário de Marketing organiza conteúdos. A publicação automática ainda não está activa.</p></div>
    </section>
    <section className="sm-public-section">
      <div className="sm-public-section-head"><span className="sm-public-eyebrow">Ecossistema</span><h2>Preparado para crescer com as tuas ferramentas.</h2><p>Estas são categorias de ferramentas que podem fazer sentido numa futura expansão. Não significam que estejam ligadas ou activas nesta versão.</p>
      <div className="sm-public-integrations"><span className="sm-public-integration">Google Workspace<small>POSSÍVEL INTEGRAÇÃO</small></span><span className="sm-public-integration">WhatsApp Business<small>POSSÍVEL INTEGRAÇÃO</small></span><span className="sm-public-integration">Meta Business<small>POSSÍVEL INTEGRAÇÃO</small></span><span className="sm-public-integration">Email e calendário<small>POSSÍVEL INTEGRAÇÃO</small></span><span className="sm-public-integration">Contabilidade<small>POSSÍVEL INTEGRAÇÃO</small></span></div>
      </div>
    </section>
    <section className="sm-public-bottom-cta"><span className="sm-public-eyebrow">O próximo passo começa aqui</span><h2>Entra no workspace e organiza a tua operação.</h2><Link className="sm-public-cta" href="/login">Aceder ao Sellmore <span>→</span></Link></section>
    <PublicFooter/><PublicAiPet/>
  </main>;
}
