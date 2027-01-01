import { published } from "@/lib/site-content";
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
export async function PublicNav() {
  const design=await published("design"), nav=await published("navegacao");
  const hex=(v:unknown,f:string)=>typeof v==="string" && /^#[0-9a-f]{6}$/i.test(v)?v:f;
  const bg=hex(design.background,"#f4f5f7"), fg=hex(design.foreground,"#16191f"), accent=hex(design.accent,"#f0a16b");
  const font=design.font==="serif"?"Georgia,serif":design.font==="monospace"?"monospace":"system-ui,sans-serif";
  const links=typeof nav.menu==="string" ? nav.menu.split("\n").map((line:string)=>line.split("|").map((s:string)=>s.trim())).filter((a:string[])=>a.length===2 && /^\/[a-z0-9/-]*$/i.test(a[1]) && !a[1].startsWith("//")):[];
  const heroBg=design.background && /^#[0-9a-f]{6}$/i.test(design.background)?bg:"";
  const heroFg=design.foreground && /^#[0-9a-f]{6}$/i.test(design.foreground)?fg:"";
  return <header className="sm-public-nav">
    <style>{`.sm-public{--sm-admin-bg:${bg};--sm-admin-fg:${fg};--sm-admin-accent:${accent};font-family:${font}} .sm-public .sm-public-section{background-color:var(--sm-admin-bg);color:var(--sm-admin-fg)} .sm-public .sm-public-cta,.sm-public .sm-public-login{background-color:var(--sm-admin-accent);color:#16191f} .sm-public .sm-public-eyebrow{color:var(--sm-admin-fg)} .sm-public .sm-public-nav{background:#101722;color:#f5f7fb;border-bottom:1px solid #2b3645} .sm-public .sm-public-nav a,.sm-public .sm-public-nav summary{color:#f5f7fb} .sm-public .sm-public-nav .sm-public-login{color:#16191f} .sm-public .sm-public-hero,.sm-public .sm-public-page-hero{background:linear-gradient(112deg,#121c2b,#273346 70%,#4b3429);color:#f5f7fb} .sm-public .sm-public-hero .sm-public-eyebrow,.sm-public .sm-public-page-hero .sm-public-eyebrow{color:#f0a16b} .sm-public .sm-public-hero h1,.sm-public .sm-public-page-hero h1,.sm-public .sm-public-hero p,.sm-public .sm-public-page-hero p{color:#f5f7fb} .sm-public .sm-public-hero h1 span{color:var(--sm-admin-accent)} ${heroBg ? `.sm-public .sm-public-hero,.sm-public .sm-public-page-hero{background:${heroBg}}` : ""} ${heroFg ? `.sm-public .sm-public-hero h1,.sm-public .sm-public-page-hero h1,.sm-public .sm-public-hero p,.sm-public .sm-public-page-hero p{color:${heroFg}}` : ""}`}</style>
    <Link href="/" className="sm-public-brand"><BrandMark/><span>Sellmore<small>BUSINESS MANAGEMENT SOFTWARE</small></span></Link>
    <nav className="sm-public-nav-links" aria-label="Navegação pública">
      <Link href="/sobre">Sobre</Link><Link href="/plataforma">Plataforma</Link><Link href="/integracoes">Integrações</Link><Link href="/servicos">Serviços</Link>
      <details className="sm-public-pages">
        <summary><span>Todas as páginas</span><i aria-hidden="true">⌄</i></summary>
        <div className="sm-public-pages-panel"><PageLinks/>{links.map(([label,href]:string[])=><Link key={href} href={href}>{label}</Link>)}</div>
      </details>
      <Link href="/login" className="sm-public-login">Entrar <span>↗</span></Link>
    </nav>
    <details className="sm-public-mobile-menu"><summary aria-label="Abrir páginas">☰</summary><div><PageLinks/>{links.map(([label,href]:string[])=><Link key={href} href={href}>{label}</Link>)}<Link href="/login">Entrar</Link></div></details>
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
export async function PublicPage({ pageKey, eyebrow, title, intro, sections, note }: { pageKey?:string; eyebrow: string; title: string; intro: string; sections: Section[]; note?: string }) {
  const d=pageKey?await published(pageKey):{};
  eyebrow=d.eyebrow||eyebrow; title=d.title||title; intro=d.description||intro;
  if(d.items){sections=String(d.items).split("\n").filter(Boolean).map((line:string)=>{const [title,body,image]=line.split("|").map(s=>s.trim());return {title,body,image:image&&image.startsWith("https://")?image:undefined};});}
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
