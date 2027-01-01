import Link from "next/link";
import BrandMark from "@/app/components/brand-mark";
import { getSite } from "@/lib/site-server";

export const metadata = {
  title: "Gestão empresarial | Sellmore",
  description: "Acompanhamento de gestão, organização operacional e desenvolvimento comercial para empresas.",
};

export default async function ServicesPage() {
  const site = await getSite();
  const { management, brand, footer } = site;
  return (
    <main className="product-home cinematic-home">
      <nav className="product-home-nav cinematic-nav">
        <Link className="product-home-brand" href="/">
          {brand.logoImage ? <img className="brand-mark" src={brand.logoImage} alt="" /> : <BrandMark />}
          <span>{brand.name}<small>{brand.tagline}</small></span>
        </Link>
        <div className="product-home-nav-actions"><Link href="/">Início</Link><Link href="/login" className="home-login">Entrar ↗</Link></div>
      </nav>
      <section className="product-home-section cinematic-intro">
        <p className="home-kicker">{management.kicker}</p>
        <h2>{management.title}<br /><span>{management.titleHighlight}</span></h2>
        <p>{management.text}</p>
        <div className="home-module-grid">
          {management.items.map((item, index) => (
            <article key={item.title}><span>{String(index + 1).padStart(2, "0")}</span><h3>{item.title}</h3><p>{item.text}</p></article>
          ))}
        </div>
        <p><Link className="home-primary section-cta" href={management.ctaLink}>{management.ctaLabel} <span>→</span></Link></p>
      </section>
      <section className="product-home-section cinematic-modules">
        <p className="home-kicker">MODELO DE ACOMPANHAMENTO</p>
        <h2>Um ciclo claro.<br /><span>Responsabilidades definidas.</span></h2>
        <ol className="steps">
          {management.process.map((step, index) => <li key={step.title}><b>{String(index + 1).padStart(2, "0")} · {step.title}</b><span>{step.text}</span></li>)}
        </ol>
        <p><Link className="home-primary section-cta" href={management.ctaLink}>Falar sobre a minha empresa <span>→</span></Link></p>
      </section>
      <footer className="product-home-footer cinematic-footer"><b>{footer.title}</b><span>Gestão empresarial e tecnologia</span><Link href="/">Voltar ao início ↗</Link></footer>
    </main>
  );
}
