"use client";

import BrandMark from "@/app/components/brand-mark";
import { useSite } from "@/app/components/site-provider";
import ConnectHub from "@/app/components/connect-hub";
import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

type Mode = "signin" | "signup";

/* Só volta para áreas conhecidas do próprio site. */
function destination(fallback: string) {
  const next = new URLSearchParams(window.location.search).get("next") ?? "";
  return /^\/(formacao|admin)(\/[\w-]+)*$/.test(next) ? next : fallback;
}
function callbackUrl() {
  const next = destination("");
  return window.location.origin + "/auth/callback" + (next ? "?next=" + encodeURIComponent(next) : "");
}

export default function LoginPage() {
  const { login } = useSite();
  const [mode, setMode] = useState<Mode>("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);

  async function signInWithGoogle() {
    setBusy(true); setMessage(""); setIsError(false);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithOAuth({ provider: "google", options: { redirectTo: callbackUrl() } });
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
        const { data, error } = await supabase.auth.signUp({ email: email.trim(), password, options: { emailRedirectTo: callbackUrl() } });
        if (error) throw error;
        if (data.session) { window.location.assign(destination("/auth/route")); return; }
        setMessage("Conta criada. Verifica o teu email para confirmares o endereço antes de entrar.");
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        if (error) throw error;
        window.location.assign(destination("/auth/route")); return;
      }
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Não foi possível concluir a operação.");
      setIsError(true);
    } finally { setBusy(false); }
  }

  return <main className="software-auth software-auth-split">
    <section className="software-auth-visual" aria-label="Apresentação da plataforma">
      <Link href="/" className="auth-visual-brand"><BrandMark/><span>+VENDAS<small>OPERATING SYSTEM</small></span></Link>
      <div className="auth-visual-copy"><p className="software-auth-kicker">{login.kicker}</p><h2>{login.title}<br/><span>{login.titleHighlight}</span></h2><p>{login.text}</p></div>
      <div className="auth-hub"><ConnectHub hint=""/></div>
      <div className="auth-visual-foot"><span>CRM · MARKETING · PROJECTOS · OPERAÇÕES</span><span>01 / WORKSPACE</span></div>
    </section>
    <section className="software-auth-side" aria-labelledby="auth-title">
      <div className="software-auth-panel">
        <div className="software-auth-brand"><BrandMark className="brand-symbol" /><span>+VENDAS<small>OPERATING SYSTEM</small></span></div>
        <div className="software-auth-heading"><p className="software-auth-kicker">ACESSO AO WORKSPACE</p><h1 id="auth-title">{mode === "signin" ? "Bem-vindo de volta." : "Criar o teu acesso."}</h1><p>{mode === "signin" ? "Entra para continuares a gerir a tua operação." : "Cria uma conta para configurares o teu espaço de trabalho."}</p></div>
        <button className="software-oauth" disabled={busy} onClick={signInWithGoogle}><img src="/google-g.svg" alt="" width="19" height="19" /> Continuar com Google</button>
        <div className="software-separator"><span>ou utiliza o teu email</span></div>
        <form className="software-auth-form" onSubmit={handleEmail}>
          <label>Email profissional<input type="email" autoComplete="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="nome@empresa.com" /></label>
          <label htmlFor="password">Palavra-passe</label>
          <span className="password-field"><input id="password" type={showPassword ? "text" : "password"} autoComplete={mode === "signin" ? "current-password" : "new-password"} minLength={6} required value={password} onChange={e => setPassword(e.target.value)} placeholder="Mínimo de 6 caracteres" /><button type="button" aria-pressed={showPassword} onClick={() => setShowPassword(v => !v)}>{showPassword ? "Ocultar" : "Mostrar"}</button></span>
          <button className="software-auth-submit" type="submit" disabled={busy}>{busy ? "A processar…" : mode === "signin" ? "Entrar no workspace" : "Criar conta"} <span>→</span></button>
        </form>
        {mode === "signin" && <p className="software-forgot"><Link href="/forgot-password">Esqueci-me da palavra-passe</Link></p>}
        <p className="software-auth-switch">{mode === "signin" ? "Ainda não tens acesso?" : "Já tens uma conta?"} <button type="button" onClick={() => { setMode(mode === "signin" ? "signup" : "signin"); setMessage(""); }}>{mode === "signin" ? "Criar conta" : "Iniciar sessão"}</button></p>
        {message && <p className={isError ? "software-auth-error" : "software-auth-notice"} role="status">{message}</p>}
        <p className="software-auth-foot">Acesso protegido. Os dados da tua organização permanecem separados dos de outras empresas.</p>
      </div>
      <footer className="software-auth-footer"><span>+VENDAS OS</span><span>ACESSO PROTEGIDO</span><span>© {new Date().getFullYear()}</span></footer>
    </section>
  </main>;
}
