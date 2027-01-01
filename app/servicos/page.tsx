import { published } from "@/lib/site-content";
import Link from "next/link";
import { PublicNav, PublicFooter } from "@/app/components/public-site";
import PublicAiPet from "@/app/components/public-ai-pet";
import "./servicos.css";

const offers = [
{n:"01",type:"Produto digital",title:"Sellmore CRM",desc:"Centraliza contactos, empresas e oportunidades para acompanhar relações comerciais num único espaço.",tag:"CRM e vendas",icon:"◉"},
{n:"02",type:"Produto digital",title:"Pipeline de vendas",desc:"Organiza oportunidades por etapas e ajuda a equipa a identificar próximos passos e seguimentos.",tag:"Processo comercial",icon:"↗"},
{n:"03",type:"Produto digital",title:"Gestão de propostas",desc:"Prepara e acompanha propostas comerciais, mantendo o contexto ligado ao cliente e ao trabalho.",tag:"Propostas",icon:"▤"},
{n:"04",type:"Produto digital",title:"Gestão de projectos",desc:"Acompanha projectos, entregáveis, responsáveis e estados para dar visibilidade à execução.",tag:"Operações",icon:"▣"},
{n:"05",type:"Produto digital",title:"Gestão de tarefas",desc:"Organiza actividades e prazos para que as responsabilidades e os próximos passos fiquem claros.",tag:"Produtividade",icon:"✓"},
{n:"06",type:"Produto digital",title:"Planeamento de marketing",desc:"Estrutura um calendário editorial e acompanha o estado dos conteúdos planeados.",tag:"Marketing",icon:"✳"},
{n:"07",type:"Produto digital",title:"Relatórios de desempenho",desc:"Consulta indicadores calculados a partir dos registos disponíveis no workspace da organização.",tag:"Análise",icon:"▥"},
{n:"08",type:"Produto digital",title:"Portal do cliente",desc:"Disponibiliza uma área privada para o cliente acompanhar propostas, projectos e informação partilhada, conforme as permissões.",tag:"Colaboração",icon:"◎"},
{n:"09",type:"Serviço",title:"Configuração do workspace",desc:"Apoio na organização inicial do espaço, utilizadores, estrutura e módulos adequados à operação.",tag:"Implementação",icon:"⚙"},
{n:"10",type:"Serviço",title:"Organização de processos comerciais",desc:"Apoio a mapear etapas, campos e rotinas de seguimento para estruturar o processo de vendas.",tag:"Consultoria operacional",icon:"⌁"},
];
export default async function ServicosPage(){const d=await published("servicos"); const catalog=d.items?String(d.items).split("\n").filter(Boolean).map((line:string,i:number)=>{const [title,desc]=line.split("|").map(s=>s.trim());return {n:String(i+1).padStart(2,"0"),type:"Oferta",title,desc,tag:"Sellmore",icon:"✳"};}):offers;return <main className="sm-public sm-offers-page"><PublicNav/>
<section className="sm-public-page-hero sm-offers-hero"><span className="sm-public-eyebrow">{d.eyebrow||"Produtos e serviços Sellmore"}</span><h1>{d.title||"Dez soluções para"}<br/><span>{d.subtitle||"fazer o trabalho avançar."}</span></h1><p>{d.description||"Conhece os módulos de gestão e os serviços de apoio pensados para organizar a actividade comercial e operacional da tua empresa."}</p><Link className="sm-public-cta" href="/login">Aceder ao workspace <span>→</span></Link><div className="sm-offers-count"><strong>{catalog.length}</strong><span>soluções apresentadas</span></div></section>
<section className="sm-offers-grid" aria-label="Catálogo de produtos e serviços">{catalog.map(item=><article className="sm-offer-card" key={item.n}><div className="sm-offer-top"><span>{item.n}</span><span>{item.type}</span></div><div className="sm-offer-icon" aria-hidden="true">{item.icon}</div><span className="sm-offer-tag">{item.tag}</span><h2>{item.title}</h2><p>{item.desc}</p><Link href="/login">Conhecer no Sellmore <span>↗</span></Link></article>)}</section>
<p className="sm-offers-note">A disponibilidade de cada módulo depende da configuração da organização. Os serviços de configuração e apoio são apresentados como ofertas comerciais; condições, preços e disponibilidade devem ser confirmados antes da contratação. Integrações externas, publicação automática nas redes sociais e pagamentos online não são anunciados como activos nesta versão.</p>
<section className="sm-public-bottom-cta"><span className="sm-public-eyebrow">Um só espaço de trabalho</span><h2>Escolhe a estrutura certa para a tua operação.</h2><Link className="sm-public-cta" href="/login">Entrar no Sellmore <span>→</span></Link></section><PublicFooter/><PublicAiPet/></main>}
