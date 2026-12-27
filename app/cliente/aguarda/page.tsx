import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export default async function ClientWaitingPage(){
 const supabase=await createClient();
 const {data:{user}}=await supabase.auth.getUser();
 if(!user) redirect("/login");
 return <main className="client-waiting"><div className="client-waiting-card"><span>+VENDAS</span><p>ACESSO AO PORTAL DO CLIENTE</p><h1>A tua conta está criada.</h1><p>O portal será activado quando a equipa associar o teu email a um registo de cliente. Usa o mesmo email que forneceste à +VENDAS.</p><small>Email autenticado: {user.email}</small><div><Link href="/login">Voltar ao acesso</Link><form action="/auth/signout" method="post"><button type="submit">Terminar sessão</button></form></div></div></main>;
}
