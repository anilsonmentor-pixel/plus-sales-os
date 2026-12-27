import Link from "next/link";
import { notFound } from "next/navigation";

const solutions: Record<string,{eyebrow:string;title:string;lead:string;features:string[]}> = {
  crm:{eyebrow:"GESTÃO DE CLIENTES",title:"Cada relação comercial, com contexto.",lead:"Organiza contactos, empresas, pedidos e histórico de interacções num só espaço de trabalho.",features:["Registo e organização de contactos","Histórico de interacções e pedidos","Acompanhamento de oportunidades","Visão centralizada da relação com cada cliente"]},
  marketing:{eyebrow:"MARKETING E PROCURA",title:"Transforma atenção em oportunidades.",lead:"Estrutura campanhas, conteúdos e seguimento de potenciais clientes para dar continuidade ao trabalho de marketing.",features:["Planeamento de campanhas e conteúdos","Organização de leads","Acompanhamento de origem e interesse","Coordenação entre marketing e vendas"]},
  vendas:{eyebrow:"VENDAS E PIPELINE",title:"Dá visibilidade a cada oportunidade.",lead:"Acompanha as etapas comerciais, propostas e próximos passos para reduzir perdas de seguimento.",features:["Pipeline de oportunidades","Etapas e estado de cada negócio","Tarefas de seguimento","Propostas e próximos passos"]},
  automacao:{eyebrow:"AUTOMAÇÃO E IA",title:"Menos tarefas repetitivas. Mais foco.",lead:"Identifica processos que podem ser simplificados com automações e ferramentas de IA, mantendo revisão humana.",features:["Mapeamento de processos","Alertas e tarefas recorrentes","Assistência à produção de conteúdos","Validação humana antes de decisões críticas"]},
  analise:{eyebrow:"DADOS E INTELIGÊNCIA DE NEGÓCIO",title:"Lê os sinais. Decide com mais clareza.",lead:"Reúne indicadores operacionais e comerciais para perceber prioridades e acompanhar resultados.",features:["Indicadores de contactos e oportunidades","Acompanhamento de tarefas e execução","Leitura de resultados por período","Relatórios para apoiar decisões"]},
  servicos:{eyebrow:"SERVIÇOS DE CRESCIMENTO",title:"Estratégia, criatividade e tecnologia.",lead:"Apoio prático para empresas que precisam de melhorar a presença digital, a comunicação e a operação comercial.",features:["Estratégia e consultoria","Criação e melhoria de websites","Identidade visual e comunicação","Marketing digital e apoio comercial"]},
  "pequenas-empresas":{eyebrow:"SOLUÇÕES PARA PEQUENAS EMPRESAS",title:"Uma estrutura simples para crescer com método.",lead:"Começa com os processos essenciais e acrescenta ferramentas à medida que a empresa ganha dimensão.",features:["Organização de contactos e pedidos","Presença digital profissional","Rotinas de seguimento comercial","Indicadores essenciais"]},
  "equipas-comerciais":{eyebrow:"SOLUÇÕES PARA EQUIPAS COMERCIAIS",title:"Uma equipa alinhada em torno das oportunidades.",lead:"Mantém as oportunidades, tarefas e próximos passos visíveis para todos os intervenientes autorizados.",features:["Pipeline partilhado","Responsáveis e tarefas","Histórico comercial","Relatórios de acompanhamento"]},
  prestadores:{eyebrow:"SOLUÇÕES PARA PRESTADORES DE SERVIÇOS",title:"Do primeiro pedido à entrega do serviço.",lead:"Organiza pedidos, propostas, projectos e comunicação com clientes ao longo do trabalho.",features:["Entrada e qualificação de pedidos","Propostas comerciais","Acompanhamento de projectos","Relação contínua com clientes"]}
};
export default async function SolutionPage({params}:{params:Promise<{slug:string}>}) {
 const {slug}=await params; const item=solutions[slug]; if(!item) notFound();
 return <main className="solution-public">
  <header><Link className="solution-brand" href="/">+VENDAS<span>.</span></Link><nav><Link href="/">Início</Link><Link href="/solicitar-orcamento">Contacto</Link><Link className="solution-cta" href={`/solicitar-orcamento?servico=${slug}`}>Pedir proposta ↗</Link></nav></header>
  <section className="solution-hero"><p>{item.eyebrow}</p><h1>{item.title}</h1><div className="solution-rule"/><p className="solution-lead">{item.lead}</p><Link className="solution-button" href={`/solicitar-orcamento?servico=${slug}`}>Falar com a +VENDAS <span>↗</span></Link></section>
  <section className="solution-details"><div><p className="solution-eyebrow">O QUE PODE INCLUIR</p><h2>Uma solução ajustada à realidade da tua empresa.</h2></div><ul>{item.features.map((feature,i)=><li key={feature}><b>0{i+1}</b><span>{feature}</span></li>)}</ul></section>
  <footer><span>+VENDAS · Estratégia, Marketing e Tecnologia</span><Link href="/">Voltar à página inicial</Link></footer>
 </main>;
}
