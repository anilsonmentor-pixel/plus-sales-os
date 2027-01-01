import Link from "next/link";
import BrandMark from "@/app/components/brand-mark";
import { submitInquiry } from "./actions";
import { getSite } from "@/lib/site-server";

type Props = { searchParams: Promise<{ success?: string; error?: string }> };

export const metadata = {
  title: "Solicitar diagnóstico | Sellmore",
  description: "Partilhe o contexto da sua empresa para iniciar um diagnóstico de gestão.",
};

export default async function InquiryPage({ searchParams }: Props) {
  const [site, params] = await Promise.all([getSite(), searchParams]);
  const { brand, footer } = site;
  return (
    <main className="product-home cinematic-home">
      <nav className="product-home-nav cinematic-nav">
        <Link className="product-home-brand" href="/">
          {brand.logoImage ? <img className="brand-mark" src={brand.logoImage} alt="" /> : <BrandMark />}
          <span>{brand.name}<small>{brand.tagline}</small></span>
        </Link>
        <div className="product-home-nav-actions"><Link href="/servicos">Serviços</Link><Link href="/" className="home-login">Início ↗</Link></div>
      </nav>
      <section className="product-home-section cinematic-intro">
        <p className="home-kicker">PRIMEIRO PASSO</p>
        <h2>Vamos compreender<br /><span>a tua empresa.</span></h2>
        <p>Partilha algumas informações. A equipa poderá analisar o pedido e entrar em contacto para perceber o contexto, as prioridades e o tipo de acompanhamento adequado.</p>
        {params.success === "1" && <p className="inquiry-feedback success" role="status">Pedido recebido. Obrigado pelo contacto.</p>}
        {params.error && <p className="inquiry-feedback error" role="alert">Não foi possível concluir o pedido. Verifica os campos e tenta novamente.</p>}
        <form className="sellmore-inquiry" action={submitInquiry} encType="multipart/form-data">
          <label>Nome completo<input name="full_name" required minLength={2} maxLength={120} autoComplete="name" /></label>
          <label>Email profissional<input name="email" type="email" required maxLength={254} autoComplete="email" /></label>
          <label>Telefone (opcional)<input name="phone" type="tel" maxLength={40} autoComplete="tel" /></label>
          <label>O que procuras?
            <select name="reason" required defaultValue="organize">
              <option value="organize">Organizar a gestão da empresa</option><option value="grow">Atrair clientes e vender mais</option><option value="launch">Lançar uma ideia ou negócio</option><option value="explore">Explorar possibilidades</option>
            </select>
          </label>
          <label>Área de interesse
            <select name="service" required defaultValue="Gestão e organização empresarial">
              <option>Gestão e organização empresarial</option><option>Estratégia e planeamento</option><option>Gestão operacional e processos</option><option>Gestão comercial e vendas</option><option>Marketing e crescimento</option><option>Controlo financeiro de gestão</option><option>Sistemas e transformação digital</option>
            </select>
          </label>
          <label className="inquiry-wide">Contexto e principais desafios<textarea name="message" required minLength={10} maxLength={1600} rows={5} placeholder="Descreve brevemente a empresa, o que precisa de melhorar e o resultado que procura." /></label>
          <label className="inquiry-wide">Documentos de apoio (opcional)<input name="attachments" type="file" multiple accept=".pdf,.jpg,.jpeg,.png,.webp,.doc,.docx,.xls,.xlsx,.txt,.zip" /></label>
          <label className="inquiry-honeypot" aria-hidden="true">Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
          <button className="home-primary inquiry-submit" type="submit">Enviar pedido <span>→</span></button>
        </form>
      </section>
      <footer className="product-home-footer cinematic-footer"><b>{footer.title}</b><span>Gestão empresarial e tecnologia</span><Link href="/servicos">Conhecer os serviços ↗</Link></footer>
    </main>
  );
}
