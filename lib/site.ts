/* Todo o conteúdo editável do site. O editor em /admin é gerado a partir desta estrutura. */
export const defaultSite={
 brand:{name:"+VENDAS",tagline:"OPERATING SYSTEM",logoImage:""},
 theme:{primary:"#c65a1c",secondary:"#e07832",accent:"#f29a60",background:"#090909",surface:"#161616",surface2:"#242424",text:"#ffffff",muted:"#b7b7b7",border:"#383838",sidebar:"#101010",sidebarText:"#eeeeee",success:"#48c99a",warning:"#f0b44d",danger:"#ff647c",gradientA:"#c65a1c",gradientB:"#e07832",radius:16,shadow:55,blur:16,motion:75,speed:1,motionEnabled:true},
 homeColors:{background:"#071321",surface:"#101f30",highlight:"#ffae70",buttonFrom:"#ff8a4d",buttonTo:"#f1bd48"},
 sections:[
  {id:"hero",visible:true},{id:"stats",visible:true},{id:"services",visible:true},{id:"hub",visible:true},{id:"pipeline",visible:true},{id:"flow",visible:true},
  {id:"simulator",visible:true},{id:"modules",visible:true},{id:"training",visible:true},
 ],
 nav:{platform:"Plataforma",services:"Gestão",modules:"Módulos",training:"Formação",login:"Entrar"},
 hero:{kicker:"O SISTEMA OPERATIVO DO TEU NEGÓCIO",title:"Gestão.",titleHighlight:"Sem limites.",text:"A Sellmore ajuda empresas a organizar a gestão, melhorar operações e desenvolver vendas, com uma plataforma que liga equipas, clientes e decisões.",primaryLabel:"Entrar na plataforma",primaryLink:"/login",secondaryLabel:"Conhecer o sistema",secondaryLink:"#modulos",mainImage:"/images/profissional-portatil.webp",sideImage:"/images/equipa-digital.webp",chips:["Vendas","Marketing","Tarefas"],captionLeft:"+VENDAS OS",captionRight:"GESTÃO INTEGRADA · ANGOLA · GLOBAL"},
 stats:[{title:"Estratégia",text:"Direcção e prioridades"},{title:"Operações",text:"Processos e execução"},{title:"Comercial",text:"Clientes e crescimento"},{title:"Controlo",text:"Indicadores e decisões"}],
 hub:{kicker:"GESTÃO COM VISÃO INTEGRADA",title:"Da estratégia à operação.",titleHighlight:"Tudo acompanhado.",text:"A Sellmore combina acompanhamento de gestão com ferramentas digitais para organizar clientes, vendas, operações, projectos e controlo financeiro.",image:"/images/reuniao-dados.webp",hint:"Toca num ícone para ver o que ele faz.",nodes:[
  {title:"Direcção",text:"Objectivos, prioridades e acompanhamento de resultados."},{title:"Vendas",text:"Clientes, oportunidades, propostas e seguimento comercial."},
  {title:"Marketing",text:"Posicionamento, comunicação e geração de procura."},{title:"Operações",text:"Processos, equipas, tarefas e entregáveis."},{title:"Finanças",text:"Orçamento de gestão, fluxo de caixa e controlo de cobranças."}]},
 management:{kicker:"GESTÃO EMPRESARIAL",title:"Gerimos a operação.",titleHighlight:"Desenvolvemos o negócio.",text:"A Sellmore trabalha com empresas que precisam de mais organização, controlo e capacidade de execução. O serviço é ajustado à realidade, dimensão e objectivos de cada negócio.",items:[
  {title:"Estratégia e direcção",text:"Diagnóstico, definição de objectivos, prioridades, plano de acção e acompanhamento de indicadores."},
  {title:"Gestão operacional",text:"Organização de processos, responsabilidades, rotinas, tarefas, prazos e qualidade de execução."},
  {title:"Gestão comercial",text:"Estruturação de CRM, pipeline, propostas, seguimento de clientes e processos de venda."},
  {title:"Marketing e crescimento",text:"Posicionamento, comunicação, planeamento de campanhas e acompanhamento de oportunidades."},
  {title:"Controlo financeiro",text:"Orçamentos de gestão, acompanhamento de receitas, despesas, cobranças e fluxo de caixa; serviços contabilísticos ou fiscais especializados apenas através de profissionais habilitados."},
  {title:"Sistemas e transformação digital",text:"Implementação de ferramentas, organização de informação, automação e relatórios de gestão."}],process:[
  {title:"Diagnóstico",text:"Compreender a empresa, os desafios, os números e os processos existentes."},
  {title:"Plano de gestão",text:"Definir prioridades, responsáveis, indicadores e um plano de execução realista."},
  {title:"Implementação",text:"Organizar rotinas e processos, acompanhar tarefas e resolver bloqueios."},
  {title:"Revisão",text:"Analisar resultados, reportar progresso e ajustar as prioridades."}],ctaLabel:"Solicitar diagnóstico empresarial",ctaLink:"/solicitar-orcamento"},
 pipeline:{kicker:"EXPERIMENTA",title:"Move um negócio até ao",titleHighlight:"fecho.",text:"Arrasta os cartões, ou toca neles, para avançares cada oportunidade.",stages:["Novo","Qualificado","Proposta","Ganho"],won:"Negócio ganho!"},
 flow:{kicker:"COMO TRABALHAMOS",title:"Diagnosticar. Executar.",titleHighlight:"Acompanhar.",image:"/images/apresentacao.webp",steps:[{title:"Diagnostica",text:"Analisamos a situação e identificamos prioridades."},{title:"Organiza",text:"Definimos processos, responsáveis e indicadores."},{title:"Acompanha",text:"Executamos, medimos e ajustamos com a empresa."}]},
 simulator:{kicker:"SIMULADOR",title:"Quanto pode valer",titleHighlight:"o teu funil?",text:"Move os controlos. É uma simulação com os teus pressupostos, não uma promessa de resultados.",leads:"Contactos por mês",rate:"Taxa de fecho (%)",ticket:"Valor médio por venda (Kz)",result:"Vendas estimadas por mês"},
 modules:{kicker:"DENTRO DO WORKSPACE",title:"As peças essenciais.",titleHighlight:"A funcionar em conjunto.",items:[{title:"CRM & Comercial",text:"Clientes, oportunidades e propostas."},{title:"Operações",text:"Processos, tarefas e entregáveis."},{title:"Financeiro",text:"Receitas, despesas e cobranças."},{title:"Gestão e análise",text:"Indicadores para decisões melhores."}]},
 training:{kicker:"FORMAÇÃO ONLINE",title:"Aprende marketing com",titleHighlight:"quem o faz.",text:"Aulas em vídeo e sessões ao vivo, orientadas por profissionais.",button:"Ver formações",empty:"As primeiras turmas serão anunciadas em breve."},
 footer:{title:"+VENDAS OS",text:"Software de gestão empresarial",link:"Aceder ao workspace"},
 login:{kicker:"UM WORKSPACE. TODA A OPERAÇÃO.",title:"O teu negócio",titleHighlight:"em movimento.",text:"Clientes, vendas, projectos e decisões conectados numa plataforma feita para dar clareza à gestão."},
 menu:[
  {link:"/dashboard",label:"Visão geral",visible:true},{link:"/crm",label:"CRM",visible:true},{link:"/marketing",label:"Marketing",visible:true},{link:"/crm#deals",label:"Vendas",visible:true},
  {link:"/crm#tasks",label:"Tarefas",visible:true},{link:"/reports",label:"Relatórios",visible:true},{link:"/settings",label:"Definições",visible:true},{link:"/crm#inquiries",label:"Pedidos e conversas",visible:true},
  {link:"/servicos/novo-contacto",label:"Registar lead",visible:true},{link:"/servicos/proposta",label:"Propostas",visible:true},{link:"/projects",label:"Projectos",visible:true},{link:"/crm#payments",label:"Pagamentos",visible:true},{link:"/formacao",label:"Formação",visible:true},
 ],
 customCss:"",
};
export type SiteContent=typeof defaultSite;

const HEX=/^#[0-9a-f]{6}$/i;
const SAFE_LINK=/^(\/(?![\/\\])|#|https:\/\/|mailto:)/i;
const SAFE_IMAGE=/^(\/(?![\/\\])|https:\/\/)[^"'()<>\\\s]*$/i;

/* Junta o conteúdo guardado com o original, aceitando só valores do tipo esperado. */
function merge(base:unknown,value:unknown,key:string):unknown{
 if(Array.isArray(base)){
  if(!Array.isArray(value))return base;
  if(key==="sections"||key==="menu"){ // lista fixa: o utilizador só reordena, esconde e renomeia
   const id=key==="menu"?"link":"id";
   const known=base as Record<string,unknown>[];
   const kept=value.flatMap(item=>{const match=known.find(k=>k[id]===(item as Record<string,unknown>)?.[id]);return match?[{...(merge(match,item,"") as object),[id]:match[id]}]:[];});
   return [...kept,...known.filter(k=>!kept.some(item=>(item as Record<string,unknown>)[id]===k[id]))];
  }
  return value.slice(0,12).map((item,i)=>merge(base[Math.min(i,base.length-1)],item,key));
 }
 if(base&&typeof base==="object"){
  const source=(value&&typeof value==="object"?value:{}) as Record<string,unknown>;
  return Object.fromEntries(Object.entries(base).map(([k,v])=>[k,merge(v,source[k],k)]));
 }
 if(typeof value!==typeof base)return base;
 if(typeof value==="number"){
  if(!Number.isFinite(value))return base;
  if(key==="shadow"||key==="motion")return Math.min(Math.max(value,0),100);
  if(key==="blur")return Math.min(Math.max(value,0),30);
  if(key==="speed")return Math.min(Math.max(value,0.5),2.5);
  return Math.min(Math.max(value,0),48);
 }
 if(typeof value==="string"){
  if(typeof base==="string"&&HEX.test(base))return HEX.test(value)?value:base;
  if(/link$/i.test(key)&&key!=="link"&&typeof base==="string"&&SAFE_LINK.test(base))return SAFE_LINK.test(value)?value:base;
  if(/image$/i.test(key))return value===""||SAFE_IMAGE.test(value)?value:base;
  if(key==="customCss")return value.replace(/</g,"").slice(0,20000);
  return value.slice(0,2000);
 }
 return value;
}
export const mergeSite=(value:unknown):SiteContent=>merge(defaultSite,value,"") as SiteContent;

export function themeCss({theme:t,homeColors:h,customCss}:SiteContent){
 const motion=t.motionEnabled?"on":"off";
 return `:root{--ui-primary:${t.primary};--ui-secondary:${t.secondary};--ui-accent:${t.accent};--ui-bg:${t.background};--ui-surface:${t.surface};--ui-surface-2:${t.surface2};--ui-text:${t.text};--ui-muted:${t.muted};--ui-border:${t.border};--ui-sidebar:${t.sidebar};--ui-sidebar-text:${t.sidebarText};--ui-success:${t.success};--ui-warning:${t.warning};--ui-danger:${t.danger};--ui-gradient-a:${t.gradientA};--ui-gradient-b:${t.gradientB};--ui-radius:${t.radius};--ui-shadow:${t.shadow};--ui-blur:${t.blur};--ui-motion:${t.motion};--ui-speed:${t.speed};--brand-accent:${t.primary};--home-bg:${h.background};--home-surface:${h.surface};--home-highlight:${h.highlight};--home-from:${h.buttonFrom};--home-to:${h.buttonTo}}html[data-theme-motion="${motion}"]{}${customCss}`;
}
