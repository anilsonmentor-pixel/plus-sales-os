"use client";

import Link from "next/link";
import { useState } from "react";

const menus = [
  { label: "Produto", links: [{ href: "/produto", title: "Visão geral", detail: "Conhece a plataforma +VENDAS." }, { href: "/produto/crm", title: "CRM e clientes", detail: "Contactos, oportunidades e seguimento." }, { href: "/produto/projetos", title: "Gestão de projetos", detail: "Propostas, tarefas e entregas." }, { href: "/produto/marketing", title: "Marketing", detail: "Planeamento e execução comercial." }] },
  { label: "Soluções", links: [{ href: "/solucoes", title: "Por necessidade", detail: "Encontra a solução certa para a tua operação." }, { href: "/solucoes/pequenas-empresas", title: "Pequenas empresas", detail: "Organização para equipas em crescimento." }, { href: "/solucoes/agencias", title: "Agências e serviços", detail: "Clientes, propostas e projetos num só fluxo." }] },
  { label: "Recursos", links: [{ href: "/sobre", title: "Sobre a +VENDAS", detail: "A nossa abordagem e princípios." }, { href: "/contacto", title: "Falar connosco", detail: "Partilha o desafio da tua empresa." }] },
];

export function PublicNavigation() {
  const [active, setActive] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  return <header className="public-nav">
    <Link href="/" className="public-brand" aria-label="+VENDAS início"><span className="brand-symbol" aria-hidden="true"><i/><b/><em/></span><span>+VENDAS<small>BUSINESS · CREATIVITY · TECHNOLOGY</small></span></Link>
    <nav className="public-nav-links" aria-label="Navegação principal">
      {menus.map(menu => <div className={`public-nav-item ${active === menu.label ? "is-open" : ""}`} key={menu.label}>
        <button type="button" aria-expanded={active === menu.label} onClick={() => setActive(active === menu.label ? null : menu.label)}>{menu.label}<span className="public-chevron" aria-hidden="true">⌄</span></button>
        <div className="public-dropdown">{menu.links.map(link => <Link key={link.href} href={link.href} onClick={() => setActive(null)}><strong>{link.title}</strong><small>{link.detail}</small></Link>)}</div>
      </div>)}
      <Link className="public-nav-direct" href="/precos">Preços</Link>
    </nav>
    <div className="public-nav-actions"><Link href="/login" className="public-login">Entrar</Link><Link href="/solicitar-orcamento" className="public-start">Começar <span>↗</span></Link></div>
    <button type="button" className="public-mobile-toggle" aria-label={mobileOpen ? "Fechar menu" : "Abrir menu"} aria-expanded={mobileOpen} onClick={() => setMobileOpen(!mobileOpen)}>{mobileOpen ? "×" : "☰"}</button>
    {mobileOpen && <div className="public-mobile-panel">
      {menus.map(menu => <section key={menu.label}><strong>{menu.label}</strong>{menu.links.map(link => <Link key={link.href} href={link.href} onClick={() => setMobileOpen(false)}>{link.title}<span>↗</span></Link>)}</section>)}
      <Link href="/precos" onClick={() => setMobileOpen(false)}>Preços <span>↗</span></Link><Link href="/login" onClick={() => setMobileOpen(false)}>Entrar <span>↗</span></Link><Link className="public-mobile-cta" href="/solicitar-orcamento" onClick={() => setMobileOpen(false)}>Começar uma conversa ↗</Link>
    </div>}
  </header>;
}

export function PublicFooter() {
  return <footer className="public-footer">
    <div className="public-footer-main"><Link href="/" className="public-brand"><span className="brand-symbol" aria-hidden="true"><i/><b/><em/></span><span>+VENDAS<small>BUSINESS · CREATIVITY · TECHNOLOGY</small></span></Link><p>Estratégia, criatividade e tecnologia para operações empresariais mais claras.</p><Link href="/solicitar-orcamento" className="public-footer-cta">Falar com a equipa ↗</Link></div>
    <div className="public-footer-links"><div><strong>Produto</strong><Link href="/produto">Visão geral</Link><Link href="/produto/crm">CRM e clientes</Link><Link href="/produto/projetos">Projetos</Link><Link href="/produto/marketing">Marketing</Link></div><div><strong>Explorar</strong><Link href="/solucoes">Soluções</Link><Link href="/precos">Preços</Link><Link href="/sobre">Sobre</Link><Link href="/contacto">Contacto</Link></div><div><strong>Conta</strong><Link href="/login">Entrar</Link><Link href="/solicitar-orcamento">Pedir proposta</Link></div></div>
    <div className="public-footer-bottom"><span>© {new Date().getFullYear()} +VENDAS · Luanda, Angola</span><span>Estratégia · Tecnologia · Execução</span></div>
  </footer>;
}
