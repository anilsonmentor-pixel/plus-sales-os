"use client";
import Link from "next/link";
import {useEffect,useState} from "react";
type Props={organizationName:string;displayName:string;role:string;children:React.ReactNode};
const items=[
["/dashboard","⌂","Visão geral"],["/servicos","✳","Serviços"],["/solicitar-orcamento","↗","Formulário público"],
["/crm#inquiries","✉","Pedidos recebidos"],["/servicos/novo-contacto","＋","Registar lead"],["/crm","▦","CRM & vendas"],
["/servicos/proposta","▤","Propostas"],["/projects","▣","Projectos & entregas"],["/marketing","◷","Conteúdos & campanhas"],["/crm#payments","Kz","Pagamentos"],["/settings","⚙","Definições"],["/developers","⌘","Developer Center"]
] as const;
export default function WorkspaceShell({organizationName,displayName,role,children}:Props){
 const [collapsed,setCollapsed]=useState(false),[mobileOpen,setMobileOpen]=useState(false);
 useEffect(()=>setCollapsed(localStorage.getItem("plus-vendas-sidebar")==="collapsed"),[]);
 function toggle(){setCollapsed(v=>{localStorage.setItem("plus-vendas-sidebar",v?"expanded":"collapsed");return !v;});}
 return <main className={`shell ${collapsed?"sidebar-collapsed":""} ${mobileOpen?"sidebar-mobile-open":""}`}>
 {mobileOpen&&<button className="sidebar-backdrop" aria-label="Fechar menu" onClick={()=>setMobileOpen(false)}/>}
 <aside className="sidebar" aria-label="Menu principal">
 <div className="sidebar-brand-row"><Link className="brand" href="/dashboard"><span className="brand-symbol" aria-hidden="true"><i/><b/><em/></span><span className="brand-wordmark">+VENDAS<small>OS · WORKSPACE</small></span></Link>
 <button className="sidebar-toggle desktop-toggle" onClick={toggle} aria-label={collapsed?"Expandir menu":"Recolher menu"}>{collapsed?"›":"‹"}</button>
 <button className="sidebar-toggle mobile-toggle" onClick={()=>setMobileOpen(false)} aria-label="Fechar menu">×</button></div>
 <div className="workspace" title={organizationName}><span className="avatar">S</span><div className="workspace-copy"><b>{organizationName}</b><small>Espaço de trabalho</small></div></div>
 <p className="nav-label">OPERAÇÃO</p><nav>{items.map(([href,icon,label],i)=><Link key={href} href={href} target={i===2?"_blank":undefined} rel={i===2?"noreferrer":undefined} className={i===0?"active":""} title={collapsed?label:undefined} onClick={()=>setMobileOpen(false)}><span className="nav-icon" aria-hidden="true">{icon}</span><span className="nav-text">{label}</span></Link>)}</nav>
 <div className="sidebar-bottom"><Link className="help" href="/solicitar-orcamento" title={collapsed?"Abrir pedido de suporte":undefined}><span className="help-title">Precisas de ajuda?</span><small className="help-copy">Abrir pedido de suporte ↗</small></Link>
 <div className="profile"><span className="avatar red">{(displayName||"U").slice(0,1).toUpperCase()}</span><div className="profile-copy"><b>{displayName}</b><small>{role}</small></div></div>
 <form className="sidebar-signout" action="/auth/signout" method="post"><button type="submit"><span aria-hidden="true">↪</span><span className="nav-text">Terminar sessão</span></button></form></div>
 </aside>
 <button className="mobile-menu-trigger" onClick={()=>setMobileOpen(true)} aria-label="Abrir menu">☰</button>
 <section className="main">{children}</section></main>;
}