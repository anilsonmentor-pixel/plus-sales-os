import Link from "next/link";
import {redirect} from "next/navigation";
import WorkspaceShell from "@/app/components/workspace-shell";
import {createClient} from "@/lib/supabase/server";

export async function session(){
 const supabase=await createClient();
 const {data:{user}}=await supabase.auth.getUser();
 if(!user)redirect("/login?next=/formacao");
 const {data:membership}=await supabase.from("organization_members").select("role,organizations(name)").eq("user_id",user.id).limit(1).maybeSingle();
 return {supabase,user,membership};
}
/* Quem tem workspace vê o menu habitual; um aluno vê um cabeçalho simples. */
export function Frame({user,membership,children}:Omit<Awaited<ReturnType<typeof session>>,"supabase">&{children:React.ReactNode}){
 if(membership){
  const org=Array.isArray(membership.organizations)?membership.organizations[0]:membership.organizations;
  return <WorkspaceShell organizationName={(org as {name?:string}|null)?.name??"Minha empresa"} displayName={user.user_metadata?.full_name??user.email??"Utilizador"} role={membership.role}><div className="portal">{children}</div></WorkspaceShell>;
 }
 return <main><nav className="admin-nav"><b>Formação</b><Link href="/formacao">Todas as formações</Link><form action="/auth/signout" method="post"><button type="submit">Terminar sessão</button></form></nav><div className="portal">{children}</div></main>;
}
