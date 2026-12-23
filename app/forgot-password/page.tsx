"use client";
import {useState} from "react";
import Link from "next/link";
import {createClient} from "@/lib/supabase/client";
export default function ForgotPasswordPage(){
 const [email,setEmail]=useState(""),[busy,setBusy]=useState(false),[message,setMessage]=useState(""),[error,setError]=useState(false);
 async function submit(event:React.FormEvent<HTMLFormElement>){
  event.preventDefault();setBusy(true);setMessage("");setError(false);
  try{
   const supabase=createClient();
   const {error}=await supabase.auth.resetPasswordForEmail(email.trim(),{redirectTo:window.location.origin+"/auth/callback?next=/reset-password"});
   if(error) throw error;
   setMessage("Se existir uma conta associada a este email, receberás uma mensagem com o link para redefinir a palavra-passe.");
  }catch(e){setMessage(e instanceof Error?e.message:"Não foi possível iniciar a recuperação.");setError(true);}
  finally{setBusy(false);}
 }
 return <main className="auth-experience"><section className="auth-entry auth-recovery"><div className="auth-entry-top"><Link href="/login">← Voltar ao acesso</Link><span>RECUPERAÇÃO SEGURA</span></div><div className="auth-card"><p className="auth-step">RECUPERAR ACESSO <span>✳</span></p><h2>Vamos recuperar a tua conta.</h2><p className="auth-sub">Indica o email associado ao teu espaço de trabalho. Enviaremos um link de recuperação, se a conta existir.</p><form onSubmit={submit}><label>Email<input type="email" autoComplete="email" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="nome@empresa.com"/></label><button className="auth-submit" type="submit" disabled={busy}>{busy?"A enviar pedido…":"Enviar link de recuperação"} <span>↗</span></button></form><p className={error?"auth-error":"auth-notice"} role="status">{message}</p></div><div className="auth-entry-bottom"><span>+VENDAS WORKSPACE</span><span>ACESSO PROTEGIDO</span></div></section></main>;
}