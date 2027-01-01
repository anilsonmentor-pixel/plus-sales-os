import Link from "next/link";
import {redirect} from "next/navigation";
import {createClient} from "@/lib/supabase/server";

/* Confirma no servidor que é o administrador da plataforma. */
export async function requireAdmin(){
 const supabase=await createClient();
 const {data:{user}}=await supabase.auth.getUser();
 if(!user)redirect("/login?next=/admin");
 const {data,error}=await supabase.rpc("is_platform_admin");
 return {supabase,user,allowed:data===true,ready:!error};
}
export function Denied({ready}:{ready:boolean}){
 return <main className="portal"><div className="panel portal-note"><h1>{ready?"Área reservada":"Falta preparar a base de dados"}</h1>
  <p>{ready?"Esta conta não é administradora da plataforma.":"Corre o ficheiro supabase/migrations/20270101120000_site_editor_and_training.sql no editor SQL do Supabase e adiciona a tua conta a platform_admins."}</p>
  <Link className="primary action-link" href="/dashboard">Voltar</Link></div></main>;
}
export function AdminNav({current}:{current:"site"|"formacao"}){
 return <nav className="admin-nav"><b>Administração</b><Link href="/admin" aria-current={current==="site"}>Editor do site</Link><Link href="/admin/formacao" aria-current={current==="formacao"}>Formação e pagamentos</Link><Link href="/dashboard">Voltar ao workspace</Link></nav>;
}
