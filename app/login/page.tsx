"use client";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const [email,setEmail] = useState("");
  const [password,setPassword] = useState("");
  const [message,setMessage] = useState("");
  const [busy,setBusy] = useState(false);
  async function oauth(provider:"google"|"facebook") {
    setBusy(true); setMessage("");
    try { const supabase=createClient(); const {error}=await supabase.auth.signInWithOAuth({provider,options:{redirectTo:location.origin+"/auth/callback"}}); if(error) throw error; }
    catch(e) { setMessage(e instanceof Error?e.message:"Não foi possível iniciar o acesso."); setBusy(false); }
  }
  async function emailLogin(e:React.FormEvent) {
    e.preventDefault();setBusy(true);setMessage("");
    try { const supabase=createClient();const {error}=await supabase.auth.signInWithPassword({email,password});if(error)throw error;location.assign("/"); }
    catch(e) { setMessage(e instanceof Error?e.message:"Falha no login."); }
    finally {setBusy(false);}
  }
  return <main className="auth-shell"><section className="auth-card"><a className="brand auth-brand" href="/"><span>+</span>SALES<small>MARKETING & CRESCIMENTO EMPRESARIAL</small></a><h1>Bem-vindo de volta.</h1><p className="auth-sub">Entra no teu espaço de trabalho.</p><button className="oauth" disabled={busy} onClick={()=>oauth("google")}>Continuar com Google</button><button className="oauth" disabled={busy} onClick={()=>oauth("facebook")}>Continuar com Facebook</button><div className="separator"><span>ou entra com email</span></div><form onSubmit={emailLogin}><label>Email<input type="email" autoComplete="email" required value={email} onChange={e=>setEmail(e.target.value)} /></label><label>Palavra-passe<input type="password" autoComplete="current-password" required value={password} onChange={e=>setPassword(e.target.value)} /></label><button className="primary auth-submit" disabled={busy}>{busy?"A processar…":"Entrar"}</button></form>{message&&<p className="auth-error" role="alert">{message}</p>}<p className="auth-foot">A autenticação social exige ativar Google e Facebook no painel Supabase e configurar os respetivos OAuth credentials.</p></section></main>;
}
