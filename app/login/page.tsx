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

  async function signInWithGoogle() {
    setBusy(true); setMessage(""); setIsError(false);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithOAuth({ provider: "google", options: { redirectTo: window.location.origin + "/auth/callback" } });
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

  return <main className="software-auth">
    <section className="software-auth-panel" aria-labelledby="auth-title">
      <div className="software-auth-brand"><BrandMark className="brand-symbol" /><span>+VENDAS<small>OPERATING SYSTEM</small></span></div>
      <div className="software-auth-heading"><p className="software-auth-kicker">ACESSO AO WORKSPACE</p><h1 id="auth-title">{mode === "signin" ? "Entrar na plataforma" : "Criar acesso"}</h1><p>{mode === "signin" ? "Acede ao teu espaço de trabalho para continuares a gerir a operação." : "Cria uma conta para iniciares a configuração do teu espaço de trabalho."}</p></div>
      <button className="software-oauth" disabled={busy} onClick={signInWithGoogle}><img src="/google-g.svg" alt="" width="19" height="19" /> Continuar com Google</button>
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
    </section>
    <footer className="software-auth-footer"><span>+VENDAS OS</span><span>CRM · MARKETING · VENDAS · OPERAÇÕES</span><span>© {new Date().getFullYear()}</span></footer>
  </main>;
}
