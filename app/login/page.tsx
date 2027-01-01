"use client";

import BrandMark from "@/app/components/brand-mark";
import { useState, useEffect } from "react";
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

  useEffect(() => {
    const code = new URLSearchParams(window.location.search).get("error");
    if (!code) return;
    const messages: Record<string, string> = {
      permissions: "Não foi possível confirmar o acesso ao workspace. Tenta novamente ou contacta o administrador.",
      configuration: "A autenticação não está configurada correctamente.",
      provider: "O Google não concluiu a autenticação. Tenta novamente.",
      auth: "Não foi possível concluir a sessão. Tenta novamente."
    };
    setMessage(messages[code] || "Não foi possível concluir o acesso.");
    setIsError(true);
  }, []);

  async function signInWithProvider(provider: "google" | "facebook") {
    setBusy(true); setMessage(""); setIsError(false);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithOAuth({ provider, options: { redirectTo: window.location.origin + "/auth/callback" } });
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
        const { data, error } = await supabase.auth.signUp({ email: email.trim(), password, options: { emailRedirectTo: window.location.origin + "/auth/callback" } });
        if (error) throw error;
        if (data.session) { window.location.assign("/auth/route"); return; }
        setMessage("Conta criada. Verifica o teu email para confirmares o endereço antes de entrar.");
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        if (error) throw error;
        window.location.assign("/auth/route"); return;
      }
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Não foi possível concluir a operação.");
      setIsError(true);
    } finally { setBusy(false); }
  }

  return <main className="software-auth software-auth-split">
    <section className="software-auth-visual" aria-label="Apresentação da plataforma">
      <Link href="/" className="auth-visual-brand"><BrandMark/><span>Sellmore<small>OPERATING SYSTEM</small></span></Link>
      <div className="auth-visual-copy"><p className="software-auth-kicker">UM WORKSPACE. TODA A OPERAÇÃO.</p><h2>O teu negócio<br/><span>em movimento.</span></h2><p>Clientes, vendas, projectos e decisões conectados numa plataforma feita para dar clareza à gestão.</p></div>
      <div className="auth-visual-art" aria-hidden="true"><div className="auth-visual-ring ring-a"/><div className="auth-visual-ring ring-b"/><div className="auth-visual-core"><BrandMark/><b>+V</b></div><div className="auth-visual-node node-a">↗<small>VENDAS</small></div><div className="auth-visual-node node-b">▤<small>DADOS</small></div><div className="auth-visual-node node-c">✦<small>FOCO</small></div><div className="auth-visual-spark spark-a"/><div className="auth-visual-spark spark-b"/></div>
      <div className="auth-visual-foot"><span>CRM · MARKETING · PROJECTOS · OPERAÇÕES</span><span>01 / WORKSPACE</span></div>
    </section>
    <section className="software-auth-side" aria-labelledby="auth-title">
      <div className="software-auth-panel">
        <div className="software-auth-brand"><BrandMark className="brand-symbol" /><span>Sellmore<small>OPERATING SYSTEM</small></span></div>
        <div className="software-auth-heading"><p className="software-auth-kicker">ACESSO AO WORKSPACE</p><h1 id="auth-title">{mode === "signin" ? "Bem-vindo de volta." : "Criar o teu acesso."}</h1><p>{mode === "signin" ? "Entra para continuares a gerir a tua operação." : "Cria uma conta para configurares o teu espaço de trabalho."}</p></div>
        <div className="software-oauth-stack"><button className="software-oauth" disabled={busy} onClick={() => signInWithProvider("google")}><img src="/google-g.svg" alt="" width="19" height="19" /> Continuar com Google</button><button className="software-oauth software-oauth-facebook" disabled={busy} onClick={() => signInWithProvider("facebook")}><span className="facebook-mark" aria-hidden="true">f</span> Continuar com Facebook</button></div>
        <div className="software-separator"><span>ou utiliza o teu email</span></div>
        <form className="software-auth-form" onSubmit={handleEmail}>
          <label>Email profissional<input type="email" autoComplete="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="nome@empresa.com" /></label>
          <label>Palavra-passe<input type="password" autoComplete={mode === "signin" ? "current-password" : "new-password"} minLength={6} required value={password} onChange={e => setPassword(e.target.value)} placeholder="Mínimo de 6 caracteres" /></label>
          <button className="software-auth-submit" type="submit" disabled={busy}>{busy ? "A processar…" : mode === "signin" ? "Entrar no workspace" : "Criar conta"} <span>→</span></button>
        </form>
        {mode === "signin" && <p className="software-forgot"><Link href="/forgot-password">Esqueci-me da palavra-passe</Link></p>}
        <p className="software-auth-switch">{mode === "signin" ? "Ainda não tens acesso?" : "Já tens uma conta?"} <button type="button" onClick={() => { setMode(mode === "signin" ? "signup" : "signin"); setMessage(""); }}>{mode === "signin" ? "Criar conta" : "Iniciar sessão"}</button></p>
        {message && <p className={isError ? "software-auth-error" : "software-auth-notice"} role="status">{message}</p>}
        <p className="software-auth-foot">Acesso protegido. Os dados da tua organização permanecem separados dos de outras empresas.</p>
      </div>
      <footer className="software-auth-footer"><span>Sellmore OS</span><span>ACESSO PROTEGIDO</span><span>© {new Date().getFullYear()}</span></footer>
    </section>
  </main>;
}
