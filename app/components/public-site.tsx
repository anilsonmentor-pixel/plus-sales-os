import Link from "next/link";
import BrandMark from "@/app/components/brand-mark";

const publicLinks = [
  ["/", "Página inicial"], ["/sobre", "Sobre o Sellmore"], ["/plataforma", "Plataforma e módulos"],
  ["/integracoes", "Integrações"], ["/servicos", "Serviços e produtos"], ["/seguranca", "Segurança"], ["/faq", "Perguntas frequentes"],
] as const;
const workspaceLinks = [
  ["/dashboard", "Visão geral"], ["/crm", "CRM e vendas"], ["/marketing", "Marketing"],
  ["/projects", "Projectos"], ["/reports", "Relatórios"], ["/servicos/proposta", "Propostas"],
  ["/settings", "Definições"], ["/cliente", "Portal do cliente"], ["/planos", "Planos"],
] as const;

function PageLinks() {
  return <>
    <p className="sm-public-menu-label">Informação pública</p>
    {publicLinks.map(([href,label])=><Link key={href} href={href}>{label}<span>↗</span></Link>)}
    <p className="sm-public-menu-label">Workspace · requer sessão</p>
    {workspaceLinks.map(([href,label])=><Link key={href} href={href}>{label}<span>↗</span></Link>)}
  </>;
}
export function PublicNav() {
  return <header className="sm-public-nav">
    <Link href="/" className="sm-public-brand"><BrandMark/><span>Sellmore<small>BUSINESS MANAGEMENT SOFTWARE</small></span></Link>
    <nav className="sm-public-nav-links" aria-label="Navegação pública">
      <Link href="/sobre">Sobre</Link><Link href="/plataforma">Plataforma</Link><Link href="/integracoes">Integrações</Link><Link href="/servicos">Serviços</Link>
      <details className="sm-public-pages">
        <summary><span>Todas as páginas</span><i aria-hidden="true">⌄</i></summary>
        <div className="sm-public-pages-panel"><PageLinks/></div>
      </details>
      <Link href="/login" className="sm-public-login">Entrar <span>↗</span></Link>
    </nav>
    <details className="sm-public-mobile-menu"><summary aria-label="Abrir páginas">☰</summary><div><PageLinks/><Link href="/login">Entrar</Link></div></details>
  </header>;
}

export function PublicFooter() {
  return <footer className="sm-public-footer">
    <div><Link href="/" className="sm-public-brand"><BrandMark/><span>Sellmore<small>BUSINESS MANAGEMENT SOFTWARE</small></span></Link><p>Gestão empresarial mais organizada, num só espaço de trabalho.</p></div>
    <div className="sm-public-footer-links"><Link href="/sobre">Sobre</Link><Link href="/plataforma">Plataforma</Link><Link href="/integracoes">Integrações</Link><Link href="/servicos">Serviços e produtos</Link><Link href="/seguranca">Segurança</Link><Link href="/faq">Ajuda</Link><Link href="/login">Entrar</Link></div>
    <small>© {new Date().getFullYear()} Sellmore. Informação sobre funcionalidades sujeita à disponibilidade actual do produto.</small>
  </footer>;
}

type Section = { title: string; body: string; image?: string; imageAlt?: string; bullets?: string[] };
export function PublicPage({ eyebrow, title, intro, sections, note }: { eyebrow: string; title: string; intro: string; sections: Section[]; note?: string }) {
  return <main className="sm-public sm-public-inner">
    <PublicNav/>
    <section className="sm-public-page-hero"><span className="sm-public-eyebrow">{eyebrow}</span><h1>{title}</h1><p>{intro}</p><Link className="sm-public-cta" href="/login">Conhecer o workspace <span>→</span></Link></section>
    <div className="sm-public-content">{sections.map((section,index)=><section className={`sm-public-info-row ${index%2?"reverse":""}`} key={section.title}>
      <div><span className="sm-public-index">{String(index+1).padStart(2,"0")}</span><h2>{section.title}</h2><p>{section.body}</p>{section.bullets?.length ? <ul>{section.bullets.map(item=><li key={item}>{item}</li>)}</ul> : null}</div>
      {section.image ? <img src={section.image} alt={section.imageAlt || section.title}/> : <div className="sm-public-info-graphic" aria-hidden="true"><span>SELLMORE</span><b>{String(index+1).padStart(2,"0")}</b><i/></div>}
    </section>)}</div>
    {note ? <p className="sm-public-note">{note}</p> : null}
    <section className="sm-public-bottom-cta"><span className="sm-public-eyebrow">COMEÇA PELO ESSENCIAL</span><h2>Organiza o trabalho. Ganha visão. Avança.</h2><Link className="sm-public-cta" href="/login">Entrar no Sellmore <span>→</span></Link></section>
    <PublicFooter/>
  </main>;
}
