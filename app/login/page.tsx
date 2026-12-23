"use client";

import BrandMark from "@/app/components/brand-mark";
import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

type Mode = "signin" | "signup";

export default function LoginPage() {
  const [mode, setMode] = useState<Mode>("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);

  async function signInWithProvider(provider: "google") {
    setBusy(true); setMessage(""); setIsError(false);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithOAuth({
        provider,
        options: { redirectTo: window.location.origin + "/auth/callback" },
      });
      if (error) throw error;
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Não foi possível iniciar a autenticação.");
      setIsError(true); setBusy(false);
    }
  }

  async function handleEmail(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setMessage(""); setIsError(false);
    try {
      const supabase = createClient();
      if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: { emailRedirectTo: window.location.origin + "/auth/callback" },
        });
        if (error) throw error;
        if (data.session) { window.location.assign("/auth/route"); return; }
        setMessage("Conta criada. Verifica o teu email para confirmares o endereço antes de entrar.");
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        if (error) throw error;
        window.location.assign("/auth/route");
        return;
      }
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Não foi possível concluir a operação.");
      setIsError(true);
    } finally { setBusy(false); }
  }

  return <main className="auth-experience">
    <section className="auth-story">
      <Link href="/" className="auth-wordmark"><BrandMark className="brand-symbol" />+VENDAS</Link>
      <div className="auth-story-copy"><p className="agency-kicker"><i/> O TEU ESPAÇO. A TUA PRÓXIMA FASE.</p><h1>As grandes ideias precisam de um <em>lugar para acontecer.</em></h1><p>Entra no teu centro de operações e transforma planos em progresso, com tudo o que importa reunido num só lugar.</p></div>
      <div className="auth-story-art"><div className="auth-orbit a"/><div className="auth-orbit b"/><div className="auth-orbit c"/><strong>MAKE<br/><em>IT MOVE.</em></strong><small>STRATEGY · CREATIVE · TECHNOLOGY</small></div>
      <div className="auth-story-foot"><span>01 / 04</span><span>UMA NOVA FORMA DE FAZER ACONTECER</span></div>
    </section>
    <section className="auth-entry">
      <div className="auth-entry-top"><Link href="/">← Voltar ao site</Link><span>ACESSO SEGURO</span></div>
      <div className="auth-card">
        <p className="auth-step">A TUA JORNADA COMEÇA AQUI <span>✳</span></p>
        <h2>{mode === "signin" ? "Bem-vindo de volta." : "Vamos criar o teu acesso."}</h2>
        <p className="auth-sub">{mode === "signin" ? "Depois do login, o sistema encaminha-te para a área correspondente ao teu perfil." : "Cria uma conta de cliente. O acesso ao portal será activado quando o teu contacto estiver registado pela equipa."}</p>
        <button className="oauth" disabled={busy} onClick={() => signInWithProvider("google")}><img className="google-image" src="/google-g.svg" alt="" width="20" height="20" /> Continuar com Google <span className="oauth-arrow">↗</span></button>
        <div className="separator">ou continua com email</div>
        <form onSubmit={handleEmail}>
          <label>Email<input type="email" autoComplete="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="nome@empresa.com" /></label>
          <label>Palavra-passe<input type="password" autoComplete={mode === "signin" ? "current-password" : "new-password"} minLength={6} required value={password} onChange={e => setPassword(e.target.value)} placeholder="Mínimo de 6 caracteres" /></label>
          <button className="auth-submit" type="submit" disabled={busy}>{busy ? "A preparar o teu acesso…" : mode === "signin" ? "Entrar na plataforma" : "Criar conta de cliente"} <span>↗</span></button>
        </form>
        {mode === "signin" && <p className="auth-forgot"><Link href="/forgot-password">Esqueci-me da palavra-passe</Link></p>}
        <p className="auth-switch">{mode === "signin" ? "És cliente e ainda não tens conta?" : "Já tens uma conta?"}{" "}<button className="text-link" onClick={() => { setMode(mode === "signin" ? "signup" : "signin"); setMessage(""); }}>{mode === "signin" ? "Criar conta" : "Iniciar sessão"}</button></p>
        <p className={isError ? "auth-error" : "auth-notice"} role="status">{message}</p>
        <p className="auth-foot">Ao continuares, aceitas utilizar a plataforma de acordo com os seus termos. A confirmação de email pode ser exigida pelo sistema.</p>
      </div>
      <div className="auth-entry-bottom"><span>+VENDAS WORKSPACE</span><span>ESTRATÉGIA EM ACÇÃO · ANGOLA</span></div>
    </section>
  </main>;
}
