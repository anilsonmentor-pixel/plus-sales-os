"use client";
import {useState} from "react";
import Link from "next/link";
import {createClient} from "@/lib/supabase/client";
export default function ResetPasswordPage(){
 const [password,setPassword]=useState(""),[confirm,setConfirm]=useState(""),[busy,setBusy]=useState(false),[message,setMessage]=useState(""),[error,setError]=useState(false);
 async function submit(event:React.FormEvent<HTMLFormElement>){
  event.preventDefault();setMessage("");setError(false);
  if(password.length<8){setMessage("A palavra-passe deve ter pelo menos 8 caracteres.");setError(true);return;}
  if(password!==confirm){setMessage("As palavras-passe não coincidem.");setError(true);return;}
  setBusy(true);
  try{
   const supabase=createClient();
   const {data:{session}}=await supabase.auth.getSession();
   if(!session) throw new Error("O link de recuperação não está activo ou já expirou. Solicita um novo link.");
   const {error}=await supabase.auth.updateUser({password});
   if(error) throw error;
   setMessage("Palavra-passe actualizada. A abrir o teu espaço de trabalho…");
   window.setTimeout(()=>window.location.assign("/dashboard"),900);
  }catch(e){setMessage(e instanceof Error?e.message:"Não foi possível actualizar a palavra-passe.");setError(true);}
  finally{setBusy(false);}
 }
 return <main className="auth-experience"><section className="auth-entry auth-recovery"><div className="auth-entry-top"><Link href="/login">← Voltar ao acesso</Link><span>ACTUALIZAÇÃO SEGURA</span></div><div className="auth-card"><p className="auth-step">NOVA PALAVRA-PASSE <span>✳</span></p><h2>Define um novo acesso.</h2><p className="auth-sub">Escolhe uma palavra-passe com pelo menos 8 caracteres.</p><form onSubmit={submit}><label>Nova palavra-passe<input type="password" autoComplete="new-password" minLength={8} required value={password} onChange={e=>setPassword(e.target.value)} placeholder="Mínimo de 8 caracteres"/></label><label>Confirmar palavra-passe<input type="password" autoComplete="new-password" minLength={8} required value={confirm} onChange={e=>setConfirm(e.target.value)} placeholder="Repete a palavra-passe"/></label><button className="auth-submit" type="submit" disabled={busy}>{busy?"A actualizar…":"Actualizar palavra-passe"} <span>↗</span></button></form><p className={error?"auth-error":"auth-notice"} role="status">{message}</p></div><div className="auth-entry-bottom"><span>+VENDAS WORKSPACE</span><span>ACESSO PROTEGIDO</span></div></section></main>;
}