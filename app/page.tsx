import Link from "next/link";
import {redirect} from "next/navigation";
import BrandMark from "@/app/components/brand-mark";
import {createClient} from "@/lib/supabase/server";

const modules=[
 ["↗","CRM e vendas","Organiza contactos, oportunidades, propostas e pagamentos num único fluxo."],
 ["◷","Marketing","Planeia campanhas e acompanha a execução das actividades."],
 ["▣","Projectos","Coordena tarefas, responsáveis, prazos e entregáveis."],
 ["▤","Relatórios","Consulta os indicadores essenciais para decidir com mais clareza."]
];
export default async function HomePage(){
 const supabase=await createClient();
 const {data:{user}}=await supabase.auth.getUser();
 if(user) redirect("/auth/route");
 return <main className="product-home">
  <nav className="product-home-nav"><Link className="product-home-brand" href="/"><BrandMark/><span>+VENDAS<small>OPERATING SYSTEM</small></span></Link><div className="product-home-nav-actions"><a href="#plataforma">Plataforma</a><a href="#modulos">Módulos</a><Link className="home-login" href="/login">Iniciar sessão ↗</Link></div></nav>
  <section className="product-home-hero"><div className="product-home-hero-copy"><p className="home-kicker">GESTÃO EMPRESARIAL · NUM SÓ WORKSPACE</p><h1>O teu negócio.<br/><span>Em movimento.</span></h1><p>Uma plataforma para organizar clientes, acompanhar vendas, gerir projectos e manter a operação sob controlo — sem saltar entre ferramentas.</p><div className="product-home-cta"><Link className="home-primary" href="/login">Entrar na plataforma <span>→</span></Link><a className="home-secondary" href="#modulos">Explorar módulos</a></div><div className="home-proof"><span><b>01</b> Workspace centralizado</span><span><b>02</b> Operação conectada</span><span><b>03</b> Visão de desempenho</span></div></div>
   <div className="home-visual" aria-label="Ilustração abstracta do painel de gestão"><div className="home-orbit"/><div className="home-orbit two"/><div className="home-dashboard-card"><div className="home-dash-top"><b>Workspace overview</b><span>● Em actividade</span></div><div className="home-dash-metrics"><article><small>Oportunidades</small><b>128</b></article><article><small>Conversão</small><b>+24%</b></article></div><div className="home-chart">{Array.from({length:7},(_,i)=><i key={i}/>)}</div></div><div className="home-floating-tag one">↗ Pipeline actualizado</div><div className="home-floating-tag two">✦ Operação conectada</div></div>
  </section>
  <section className="product-home-section" id="plataforma"><p className="home-kicker">UM CENTRO DE OPERAÇÕES</p><h2>Menos dispersão.<br/>Mais controlo.</h2><p>O +VENDAS OS reúne os processos essenciais do negócio numa interface consistente, com informação organizada por espaço de trabalho.</p></section>
  <section className="product-home-section" id="modulos"><p className="home-kicker">DENTRO DA PLATAFORMA</p><h2>Ferramentas que trabalham em conjunto.</h2><div className="home-module-grid">{modules.map(([icon,title,description])=><article key={title}><span>{icon}</span><h3>{title}</h3><p>{description}</p></article>)}</div></section>
  <footer className="product-home-footer"><b>+VENDAS OS</b><span>Software de gestão empresarial</span><Link href="/login">Aceder ao workspace ↗</Link></footer>
 </main>;
}
