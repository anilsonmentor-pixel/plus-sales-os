import Link from "next/link";
import { PublicFooter, PublicNavigation } from "./public-navigation";

type Props = { eyebrow: string; title: string; highlight: string; description: string; points: { title: string; description: string }[]; cta?: string; href?: string };

export default function PublicInfoPage({ eyebrow, title, highlight, description, points, cta = "Falar com a equipa", href = "/solicitar-orcamento" }: Props) {
  return <main className="public-site"><PublicNavigation />
    <section className="public-page-hero"><p className="public-eyebrow">{eyebrow}</p><h1>{title}<em>{highlight}</em></h1><p>{description}</p><div className="public-page-actions"><Link href={href} className="public-page-primary">{cta} ↗</Link><Link href="/produto" className="public-page-secondary">Explorar a plataforma</Link></div><div className="public-page-index"><span>+VENDAS</span><i/><span>CLAREZA OPERACIONAL</span><i/><span>EXECUÇÃO</span></div></section>
    <section className="public-feature-grid">{points.map((point, index) => <article key={point.title}><span>0{index + 1}</span><h2>{point.title}</h2><p>{point.description}</p></article>)}</section>
    <section className="public-page-bottom"><div><small>PRÓXIMO PASSO</small><h2>Vamos transformar<br/>o teu desafio em <em>ação.</em></h2></div><Link href="/solicitar-orcamento">Começar uma conversa ↗</Link></section>
    <PublicFooter />
  </main>;
}
