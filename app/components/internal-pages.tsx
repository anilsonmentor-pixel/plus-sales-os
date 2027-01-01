"use client";
import Link from "next/link";
import {usePathname} from "next/navigation";
const groups=[
 {name:"Gestão",links:[["/dashboard","Visão geral"],["/crm","CRM"],["/crm#deals","Oportunidades"],["/crm#tasks","Tarefas"],["/crm#inquiries","Pedidos e conversas"],["/crm#payments","Pagamentos"],["/projects","Projectos"],["/reports","Relatórios"],["/settings","Definições"]]},
 {name:"Serviços e marketing",links:[["/marketing","Marketing"],["/servicos","Serviços"],["/servicos/novo-contacto","Novo contacto"],["/servicos/proposta","Propostas"],["/planos","Planos"],["/precos","Preços"],["/solicitar-orcamento","Solicitar orçamento"]]},
 {name:"Conta e ajuda",links:[["/cliente","Área do cliente"],["/cliente/aguarda","Aguardar aprovação"],["/onboarding","Configuração inicial"],["/onboarding/intake","Perfil inicial"],["/faq","Perguntas frequentes"],["/","Página inicial"],["/login","Iniciar sessão"],["/forgot-password","Recuperar palavra-passe"],["/reset-password","Repor palavra-passe"]]}
];
export default function InternalPages(){const path=usePathname();return <details className="internal-pages"><summary style={{cursor:"pointer",padding:"12px 8px",fontWeight:600,listStyle:"none",display:"flex",justifyContent:"space-between",alignItems:"center"}}>Todas as páginas <span aria-hidden="true">⌄</span></summary><div style={{padding:"0 8px 12px",maxHeight:"55vh",overflowY:"auto"}}>{groups.map(g=><div key={g.name}><p style={{fontSize:12,opacity:.75,margin:"12px 0 4px"}}>{g.name}</p>{g.links.map(([href,label])=><Link key={href} href={href} style={{display:"block",padding:"7px 8px",borderRadius:8,textDecoration:"none",fontWeight:path===href?700:400}}>{label}</Link>)}</div>)}</div></details>}
