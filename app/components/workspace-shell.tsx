"use client";
import BrandMark from "@/app/components/brand-mark";
import Link from "next/link";
import {useEffect,useState} from "react";
import {usePathname} from "next/navigation";
import CommandPalette from "./command-palette";
import NavIcon,{type IconName} from "./nav-icon";
import {useSite} from "./site-provider";
import {createClient} from "@/lib/supabase/client";
type Props={organizationName:string;displayName:string;role:string;children:React.ReactNode};
const icons:Record<string,IconName>={"/dashboard":"home","/crm":"crm","/marketing":"marketing","/crm#deals":"sales","/crm#tasks":"tasks","/reports":"reports","/settings":"settings","/crm#inquiries":"inbox","/servicos/novo-contacto":"lead","/servicos/proposta":"proposal","/projects":"projects","/crm#payments":"payments","/formacao":"projects","/admin":"settings"};
const companyItems=[["/empresa","home","Minha empresa"],["/empresa/equipa","crm","Equipa"],["/empresa/reunioes","tasks","Reuniões"],["/empresa/financas","payments","Finanças"],["/empresa/previsoes","reports","Previsões"]] as const;
export default function WorkspaceShell({organizationName,displayName,role,children}:Props){
 const pathname=usePathname();
 const site=useSite();
 const [isAdmin,setIsAdmin]=useState(false);
 useEffect(()=>{createClient().rpc("is_platform_admin").then(({data})=>setIsAdmin(data===true));},[]);
 const baseItems=site.menu.filter(m=>m.visible).map(m=>[m.link,icons[m.link],m.label] as const);
 const items=[...baseItems,...companyItems,...(isAdmin?[["/admin","settings","Administração"] as const]:[])];
 const [collapsed,setCollapsed]=useState(false),[mobileOpen,setMobileOpen]=useState(false);
 useEffect(()=>setCollapsed(localStorage.getItem("plus-vendas-sidebar")==="collapsed"),[]);
 function toggle(){setCollapsed(v=>{localStorage.setItem("plus-vendas-sidebar",v?"expanded":"collapsed");return !v;});}
 const active=(href:string)=>pathname===href.split("#")[0]||(href==="/empresa"&&pathname.startsWith("/empresa/"));
 return <main className={`shell ${collapsed?"sidebar-collapsed":""} ${mobileOpen?"sidebar-mobile-open":""}`}>
 {mobileOpen&&<button className="sidebar-backdrop" aria-label="Fechar menu" onClick={()=>setMobileOpen(false)}/>}
 <aside className="sidebar" aria-label="Navegação do software">
 <div className="sidebar-brand-row"><Link className="brand" href="/dashboard"><BrandMark className="brand-symbol" /><span className="brand-wordmark">{site.brand.name}<small>{site.brand.tagline}</small></span></Link>
 <button className="sidebar-toggle desktop-toggle" onClick={toggle} aria-label={collapsed?"Expandir menu":"Recolher menu"}>{collapsed?"›":"‹"}</button>
 <button className="sidebar-toggle mobile-toggle" onClick={()=>setMobileOpen(false)} aria-label="Fechar menu">×</button></div>
 <div className="workspace" title={organizationName}><span className="avatar">S</span><div className="workspace-copy"><b>{organizationName}</b><small>Espaço de trabalho</small></div></div>
 <CommandPalette items={items}/>
 <p className="nav-label">APLICAÇÃO</p><nav>{baseItems.map(([href,icon,label])=><Link key={href} href={href} className={active(href)?"active":""} title={collapsed?label:undefined} onClick={()=>setMobileOpen(false)}><span className="nav-icon" aria-hidden="true"><NavIcon name={icon}/></span><span className="nav-text">{label}</span></Link>)}</nav>
 <p className="nav-label company-nav-label">GESTÃO EMPRESARIAL</p><nav>{companyItems.map(([href,icon,label])=><Link key={href} href={href} className={active(href)?"active":""} title={collapsed?label:undefined} onClick={()=>setMobileOpen(false)}><span className="nav-icon" aria-hidden="true"><NavIcon name={icon}/></span><span className="nav-text">{label}</span></Link>)}</nav>
 {isAdmin&&<><p className="nav-label">PLATAFORMA</p><nav><Link href="/admin" className={active("/admin")?"active":""}><span className="nav-icon"><NavIcon name="settings"/></span><span className="nav-text">Administração</span></Link></nav></>}
 <div className="sidebar-bottom"><Link className="help" href="/crm#inquiries" title={collapsed?"Abrir pedidos e conversas":undefined}><span className="help-title">Ajuda e suporte</span><small className="help-copy">Consultar pedidos e conversas ↗</small></Link>
 <div className="profile"><span className="avatar red">{(displayName||"U").slice(0,1).toUpperCase()}</span><div className="profile-copy"><b>{displayName}</b><small>{role}</small></div></div>
 <form className="sidebar-signout" action="/auth/signout" method="post"><button type="submit"><span aria-hidden="true">↪</span><span className="nav-text">Terminar sessão</span></button></form></div>
 </aside>
 <button className="mobile-menu-trigger" onClick={()=>setMobileOpen(true)} aria-label="Abrir menu">☰</button>
 <section className="main">{children}</section></main>;
}
