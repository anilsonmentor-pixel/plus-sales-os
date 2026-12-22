"use client";

import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import HumanCheck from "@/app/components/human-check";

type Mode = "signin" | "signup";

export default function LoginPage() {
  const [mode, setMode] = useState<Mode>("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const [humanToken, setHumanToken] = useState("");
  const [humanCheckVersion, setHumanCheckVersion] = useState(0);

  async function requireHumanVerification() {
    if (!humanToken) throw new Error("Confirma primeiro que és humano.");
    const response = await fetch("/api/verify-human", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token: humanToken, action: "login" }),
      cache: "no-store",
    });
    const result = await response.json() as { success?: boolean; error?: string };
    if (!response.ok || result.success !== true) {
      throw new Error(result.error === "verification_not_configured"
        ? "A protecção anti-robô ainda não foi configurada."
        : "A verificação expirou ou não foi aceite. Confirma novamente.");
    }
  }

  function resetHumanVerification() {
    setHumanToken("");
    setHumanCheckVersion(value => value + 1);
  }

  async function signInWithProvider(provider: "google") {
    setBusy(true); setMessage(""); setIsError(false);
    try {
      await requireHumanVerification();
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithOAuth({
        provider,
        options: { redirectTo: window.location.origin + "/auth/callback" },
      });
      if (error) throw error;
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Não foi possível iniciar a autenticação.");
      setIsError(true);
      resetHumanVerification();
      setBusy(false);
    }
  }

  async function handleEmail(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setMessage(""); setIsError(false);
    try {
      await requireHumanVerification();
      const supabase = createClient();
      if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: { emailRedirectTo: window.location.origin + "/auth/callback" },
        });
        if (error) throw error;
        if (data.session) { window.location.assign("/dashboard"); return; }
        setMessage("Conta criada. Verifica o teu email para confirmares o endereço antes de entrar.");
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        if (error) throw error;
        window.location.assign("/dashboard");
        return;
      }
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Não foi possível concluir a operação.");
      setIsError(true);
      resetHumanVerification();
    } finally { setBusy(false); }
  }

  return <main className="auth-experience">
    <section className="auth-story">
      <Link href="/" className="auth-wordmark"><span className="brand-symbol"><i/><b/><em/></span>+VENDAS</Link>
      <div className="auth-story-copy"><p className="agency-kicker"><i/> O TEU ESPAÇO. A TUA PRÓXIMA FASE.</p><h1>As grandes ideias precisam de um <em>lugar para acontecer.</em></h1><p>Entra no teu centro de operações e transforma planos em progresso, com tudo o que importa reunido num só lugar.</p></div>
      <div className="auth-story-art"><div className="auth-orbit a"/><div className="auth-orbit b"/><div className="auth-orbit c"/><strong>MAKE<br/><em>IT MOVE.</em></strong><small>STRATEGY · CREATIVE · TECHNOLOGY</small></div>
      <div className="auth-story-foot"><span>01 / 04</span><span>UMA NOVA FORMA DE FAZER ACONTECER</span></div>
    </section>
    <section className="auth-entry">
      <div className="auth-entry-top"><Link href="/">← Voltar ao início</Link><span>ACESSO SEGURO</span></div>
      <div className="auth-card">
        <p className="auth-step">A TUA JORNADA COMEÇA AQUI <span>✳</span></p>
        <h2>{mode === "signin" ? "Bem-vindo de volta." : "Vamos criar o teu acesso."}</h2>
        <p className="auth-sub">{mode === "signin" ? "O teu próximo passo está à tua espera." : "Cria a tua conta e prepara o teu espaço de trabalho."}</p>
        <HumanCheck key={humanCheckVersion} action="login" onTokenChange={setHumanToken} />
        <button className="oauth" disabled={busy || !humanToken} onClick={() => signInWithProvider("google")}><span className="google-mark">G</span> Continuar com Google <span className="oauth-arrow">↗</span></button>
        <div className="separator">ou continua com email</div>
        <form onSubmit={handleEmail}>
          <label>Email<input type="email" autoComplete="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="nome@empresa.com" /></label>
          <label>Palavra-passe<input type="password" autoComplete={mode === "signin" ? "current-password" : "new-password"} minLength={6} required value={password} onChange={e => setPassword(e.target.value)} placeholder="Mínimo de 6 caracteres" /></label>
          <button className="auth-submit" type="submit" disabled={busy || !humanToken}>{busy ? "A preparar o teu acesso…" : mode === "signin" ? "Entrar no meu espaço" : "Criar a minha conta"} <span>↗</span></button>
        </form>
        <p className="auth-switch">{mode === "signin" ? "Ainda não tens acesso?" : "Já tens uma conta?"}{" "}<button className="text-link" onClick={() => { setMode(mode === "signin" ? "signup" : "signin"); setMessage(""); resetHumanVerification(); }}>{mode === "signin" ? "Criar conta" : "Iniciar sessão"}</button></p>
        <p className={isError ? "auth-error" : "auth-notice"} role="status">{message}</p>
        <p className="auth-foot">Ao continuares, aceitas utilizar a plataforma de acordo com os seus termos. A confirmação de email pode ser exigida pelo sistema.</p>
      </div>
      <div className="auth-entry-bottom"><span>+VENDAS WORKSPACE</span><span>ESTRATÉGIA EM ACÇÃO · ANGOLA</span></div>
    </section>
  </main>;
}
