"use client";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function oauth(provider: "google" | "facebook") {
    setBusy(true); setMessage("");
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithOAuth({
        provider,
        options: { redirectTo: location.origin + "/auth/callback" },
      });
      if (error) throw error;
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Não foi possível iniciar o acesso.");
      setBusy(false);
    }
  }

  async function submitEmail(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setMessage("");
    try {
      const supabase = createClient();
      if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: { data: { full_name: name } },
        });
        if (error) throw error;
        if (data.session) location.assign("/");
        else setMessage("Conta criada. Confirma o teu email para ativares o acesso.");
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        location.assign("/");
      }
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Não foi possível concluir o pedido.");
    } finally {
      setBusy(false);
    }
  }

  return <main className="auth-shell"><section className="auth-card">
    <a className="brand auth-brand" href="/"><span>+</span>SALES<small>MARKETING & CRESCIMENTO EMPRESARIAL</small></a>
    <h1>{mode === "login" ? "Bem-vindo de volta." : "Cria a tua conta."}</h1>
    <p className="auth-sub">{mode === "login" ? "Entra no teu espaço de trabalho." : "Começa a configurar o teu espaço +SALES."}</p>
    <button className="oauth" disabled={busy} onClick={() => oauth("google")}>Continuar com Google</button>
    <button className="oauth" disabled={busy} onClick={() => oauth("facebook")}>Continuar com Facebook</button>
    <div className="separator"><span>ou {mode === "login" ? "entra" : "regista-te"} com email</span></div>
    <form onSubmit={submitEmail}>
      {mode === "signup" && <label>Nome<input type="text" autoComplete="name" required value={name} onChange={e => setName(e.target.value)} /></label>}
      <label>Email<input type="email" autoComplete="email" required value={email} onChange={e => setEmail(e.target.value)} /></label>
      <label>Palavra-passe<input type="password" autoComplete={mode === "login" ? "current-password" : "new-password"} minLength={8} required value={password} onChange={e => setPassword(e.target.value)} /></label>
      <button className="primary auth-submit" disabled={busy}>{busy ? "A processar…" : mode === "login" ? "Entrar" : "Criar conta"}</button>
    </form>
    <p className="auth-error" role="alert">{message}</p>
    <p className="auth-foot">
      {mode === "login" ? "Ainda não tens conta? " : "Já tens uma conta? "}
      <button type="button" className="text-link" onClick={() => { setMode(mode === "login" ? "signup" : "login"); setMessage(""); }}>
        {mode === "login" ? "Criar conta" : "Entrar"}
      </button>
      <br />O acesso Google/Facebook depende da ativação dos fornecedores OAuth e das credenciais no painel Supabase.
    </p>
  </section></main>;
}
