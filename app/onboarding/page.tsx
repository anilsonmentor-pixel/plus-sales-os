import { createWorkspace } from "./actions";
import Link from "next/link";

export default async function OnboardingPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const params = await searchParams;
  return (
    <main className="auth-experience onboarding-experience">
      <section className="auth-story">
        <Link href="/" className="auth-wordmark"><span className="brand-symbol"><i/><b/><em/></span>+VENDAS</Link>
        <div className="auth-story-copy"><p className="agency-kicker"><i/> CONFIGURAÇÃO INICIAL</p><h1>Um espaço feito para a tua <em>ambição.</em></h1><p>Vamos preparar a base da tua operação. Este espaço será o centro de trabalho da tua empresa.</p></div>
        <div className="auth-story-art"><div className="auth-orbit a"/><div className="auth-orbit b"/><div className="auth-orbit c"/><strong>YOUR<br/><em>NEXT MOVE.</em></strong><small>BUILD · CONNECT · GROW</small></div>
        <div className="auth-story-foot"><span>02 / 04</span><span>PRIMEIRO, CRIAMOS A TUA BASE</span></div>
      </section>
      <section className="auth-entry">
        <div className="auth-entry-top"><Link href="/login">← Voltar</Link><span>PASSO 1 DE 2</span></div>
        <div className="auth-card">
          <p className="auth-step">VAMOS CONHECER O TEU NEGÓCIO <span>✳</span></p>
          <h2>Onde começa a tua história?</h2>
          <p className="auth-sub">Dá um nome ao teu espaço e diz-nos o que queres alcançar. Podes ajustar os detalhes mais tarde.</p>
          {params.error && <p className="auth-error" role="alert">Não foi possível concluir a configuração. Confirma os dados e tenta novamente.</p>}
          <form action={createWorkspace}>
            <label>Nome da empresa<input name="name" type="text" minLength={2} maxLength={120} required placeholder="Ex.: A minha empresa" /></label>
            <label>Identificador único<input name="slug" type="text" minLength={3} maxLength={60} pattern="[a-z0-9-]+" required placeholder="a-minha-empresa" /><small className="field-hint">Letras minúsculas, números e hífen. Sem espaços.</small></label>
            <fieldset className="intent-field"><legend>O que te trouxe à +VENDAS?</legend><label><input type="radio" name="intent" value="launch" required/> Quero lançar ou estruturar um negócio.</label><label><input type="radio" name="intent" value="grow"/> Quero atrair clientes e aumentar vendas.</label><label><input type="radio" name="intent" value="organize"/> Quero organizar a minha operação.</label><label><input type="radio" name="intent" value="explore"/> Estou a explorar possibilidades.</label></fieldset>
            <button className="auth-submit" type="submit">Criar o meu espaço <span>↗</span></button>
          </form>
          <p className="auth-foot">A tua resposta ajuda a contextualizar a experiência. O acesso e as permissões continuam sujeitos às regras da organização.</p>
        </div>
        <div className="auth-entry-bottom"><span>+VENDAS WORKSPACE</span><span>PASSO 1 · CONFIGURAÇÃO</span></div>
      </section>
    </main>
  );
}
