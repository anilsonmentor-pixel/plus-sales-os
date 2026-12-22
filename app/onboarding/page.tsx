import { createWorkspace } from "./actions";

export default function OnboardingPage() {
  return (
    <main className="auth-shell">
      <section className="auth-card">
        <a className="brand auth-brand" href="/"><span>+</span>SALES<small>WORKSPACE SETUP</small></a>
        <h1>Cria o teu espaço.</h1>
        <p className="auth-sub">Este será o ambiente da tua empresa. Poderás convidar a equipa depois.</p>
        <form action={createWorkspace}>
          <label>Nome da empresa<input name="name" type="text" minLength={2} maxLength={120} required placeholder="Ex.: Minha Empresa" /></label>
          <label>Identificador<input name="slug" type="text" minLength={3} maxLength={60} pattern="[a-z0-9-]+" required placeholder="minha-empresa" /></label>
          <p className="auth-foot">Usa letras minúsculas, números e hífen. Este identificador será único.</p>
          <button className="primary auth-submit" type="submit">Criar espaço de trabalho</button>
        </form>
      </section>
    </main>
  );
}
