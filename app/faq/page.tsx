import { published } from "@/lib/site-content";
import Link from "next/link";
import { PublicNav, PublicFooter } from "@/app/components/public-site";
import PublicAiPet from "@/app/components/public-ai-pet";
const questions = [
 ["O que é o Sellmore?","Uma plataforma de gestão empresarial para contactos, oportunidades, marketing, propostas, projectos, pagamentos e relatórios."],
 ["Como entro na minha conta?","Acede à página Entrar e utiliza um dos métodos de autenticação configurados para a tua conta."],
 ["Como adiciono um contacto?","Depois de entrares no workspace, abre o módulo CRM para registar contactos e acompanhar oportunidades."],
 ["O Sellmore publica automaticamente nas redes sociais?","Não nesta versão. O módulo Marketing permite planear conteúdos e acompanhar o calendário editorial."],
 ["O Sellmore tem um assistente de IA activo?","A conversa apresentada no site é uma demonstração com respostas pré-programadas. Não existe nesta versão um motor de IA ligado aos dados da organização."],
 ["As integrações com Google, WhatsApp e Meta já estão activas?","O Google pode ser utilizado para autenticação. Outras ligações de negócio são possibilidades futuras e não devem ser consideradas activas sem implementação e configuração próprias."],
 ["Como funcionam os pagamentos?","Os pagamentos são registados manualmente. Não existe gateway de pagamento online nem reconciliação bancária automática activa nesta fase."],
 ["Como funcionam os cookies?","Os cookies essenciais mantêm a sessão. As categorias opcionais podem ser recusadas ou configuradas no painel de consentimento."],
 ["Como altero as minhas escolhas de cookies?","Utiliza o botão Cookies no canto inferior esquerdo da página."],
 ["Como altero a aparência do workspace?","Consulta as definições disponíveis para a organização, se estiverem activadas na tua conta."]
];
export default async function FAQ(){const d=await published("faq");const entries=d.items?String(d.items).split("\n").filter(Boolean).map((line:string)=>line.split("|").map(s=>s.trim())):questions;return <main className="sm-public sm-public-inner"><PublicNav/><section className="sm-public-page-hero"><span className="sm-public-eyebrow">{d.eyebrow||"Ajuda e informação"}</span><h1>{d.title||"Perguntas frequentes."}</h1><p>{d.description||"Respostas directas sobre as funcionalidades, os acessos e os limites actuais do Sellmore."}</p><Link className="sm-public-cta" href="/login">Entrar no workspace <span>→</span></Link></section><section className="sm-public-faq">{entries.map(([q,a])=><details key={q}><summary>{q}<span>＋</span></summary><p>{a}</p></details>)}</section><PublicFooter/><PublicAiPet/></main>}
