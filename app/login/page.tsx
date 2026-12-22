"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function signInWithGoogle() {
    setBusy(true);
    setMessage("");
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo: window.location.origin + "/auth/callback" },
      });
      if (error) throw error;
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Não foi possível iniciar o acesso Google.");
      setBusy(false);
    }
  }

  return <main className="auth-shell"><section className="auth-card">
    <a className="brand auth-brand" href="/"><span>+</span>SALES<small>MARKETING & CRESCIMENTO EMPRESARIAL</small></a>
    <h1>Entra na +SALES.</h1>
    <p className="auth-sub">Acede ao teu espaço de trabalho com a tua conta Google.</p>
    <button className="oauth google-only" disabled={busy} onClick={signInWithGoogle}>
      <span className="google-mark">G</span>{busy ? "A redirecionar…" : "Continuar com Google"}
    </button>
    <p className="auth-error" role="alert">{message}</p>
    <p className="auth-foot">O início de sessão Google será ativado assim que configurares as credenciais OAuth no Supabase.</p>
  </section></main>;
}
