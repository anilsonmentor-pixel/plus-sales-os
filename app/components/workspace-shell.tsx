"use client";
import InternalPages from "@/app/components/internal-pages";
import BrandMark from "@/app/components/brand-mark";
import Link from "next/link";
import {useEffect,useState} from "react";
import {usePathname} from "next/navigation";
type Props={organizationName:string;displayName:string;role:string;children:React.ReactNode};
const items=[
 ["/dashboard","⌂","Visão geral"],["/crm","▦","CRM"],["/workspace/companies","▤","Empresas"],["/workspace/segments","◈","Segmentação"],
 ["/workspace/collaboration","◉","Colaboração"],["/workspace/inbox","✉","Caixa de entrada"],["/marketing","◷","Marketing"],
 ["/workspace/library","▧","Biblioteca de conteúdos"],["/workspace/analytics","▥","Desempenho social"],["/workspace/automation","⚡","Automações"],
 ["/projects","▣","Projectos"],["/crm#tasks","✓","Tarefas"],["/reports","▤","Relatórios"],["/workspace/developer","⌘","Developer Center"],
 ["/settings","⚙","Definições"],["/servicos/proposta","▤","Propostas"]
] as const;
export default function WorkspaceShell({organizationName,displayName,role,children}:Props){
 const pathname=usePathname();
 const [collapsed,setCollapsed]=useState(false),[mobileOpen,setMobileOpen]=useState(false);
 useEffect(()=>setCollapsed(localStorage.getItem("sellmore-sidebar")==="collapsed"),[]);
 function toggle(){setCollapsed(v=>{localStorage.setItem("sellmore-sidebar",v?"expanded":"collapsed");return !v;});}
 return <main className={`shell ${collapsed?"sidebar-collapsed":""} ${mobileOpen?"sidebar-mobile-open":""}`}>
 {mobileOpen&&<button className="sidebar-backdrop" aria-label="Fechar menu" onClick={()=>setMobileOpen(false)}/>}
 <aside className="sidebar" aria-label="Navegação do software">
 <div className="sidebar-brand-row"><Link className="brand" href="/dashboard"><BrandMark className="brand-symbol" /><span className="brand-wordmark">Sellmore<small>OPERATING SYSTEM</small></span></Link>
 <button className="sidebar-toggle desktop-toggle" onClick={toggle} aria-label={collapsed?"Expandir menu":"Recolher menu"}>{collapsed?"›":"‹"}</button>
 <button className="sidebar-toggle mobile-toggle" onClick={()=>setMobileOpen(false)} aria-label="Fechar menu">×</button></div>
 <div className="workspace" title={organizationName}><span className="avatar">S</span><div className="workspace-copy"><b>{organizationName}</b><small>Espaço de trabalho</small></div></div>
 <p className="nav-label">APLICAÇÃO</p><InternalPages/><nav>{items.map(([href,icon,label])=><Link key={href} href={href} className={pathname===href.split("#")[0]&&!href.includes("#")?"active":""} title={collapsed?label:undefined} onClick={()=>setMobileOpen(false)}><span className="nav-icon" aria-hidden="true">{icon}</span><span className="nav-text">{label}</span></Link>)}</nav>
 <div className="sidebar-bottom"><Link className="help" href="/crm#inquiries" title={collapsed?"Abrir pedidos e conversas":undefined}><span className="help-title">Ajuda e suporte</span><small className="help-copy">Consultar pedidos e conversas ↗</small></Link>
 <div className="profile"><span className="avatar red">{(displayName||"U").slice(0,1).toUpperCase()}</span><div className="profile-copy"><b>{displayName}</b><small>{role}</small></div></div>
 <form className="sidebar-signout" action="/auth/signout" method="post"><button type="submit"><span aria-hidden="true">↪</span><span className="nav-text">Terminar sessão</span></button></form></div>
 </aside>
 <button className="mobile-menu-trigger" onClick={()=>setMobileOpen(true)} aria-label="Abrir menu">☰</button>
 <section className="main">{children}</section></main>;
}
