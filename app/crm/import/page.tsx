import Link from "next/link";
import {redirect} from "next/navigation";
import {createClient} from "@/lib/supabase/server";
import WorkspaceShell from "@/app/components/workspace-shell";
import {importContactsCsv} from "@/app/workspace/actions";
export default async function ImportContacts({searchParams}:{searchParams:Promise<{error?:string;imported?:string}>}){
 const params=await searchParams,supabase=await createClient();const {data:{user}}=await supabase.auth.getUser();if(!user)redirect("/login");
 const {data:member}=await supabase.from("organization_members").select("organization_id,role,organizations(name)").eq("user_id",user.id).limit(1).maybeSingle();if(!member)redirect("/onboarding");
 const org=Array.isArray(member.organizations)?member.organizations[0]:member.organizations,displayName=user.user_metadata?.full_name??user.email??"Utilizador";
 return <WorkspaceShell organizationName={org?.name??"Minha empresa"} displayName={displayName} role={member.role}><div className="crm-content"><div className="crm-heading"><div><p className="eyebrow">CRM · DADOS</p><h1>Importar contactos<span>.</span></h1><p className="sub">Importa ficheiros CSV para a organização actual.</p></div><Link className="crm-back" href="/crm">← Voltar ao CRM</Link></div>
 {params.imported&&<p className="crm-alert success">{params.imported} contactos importados.</p>}{params.error&&<p className="crm-alert error">{params.error==="headers"?"O CSV precisa de uma coluna first_name ou nome.":params.error==="rows"?"Não foram encontrados contactos válidos.":params.error==="save"?"A importação falhou. Verifica os dados e tenta novamente.":"O conteúdo CSV está vazio ou inválido."}</p>}
 <section className="crm-panel"><h2>Colar conteúdo CSV</h2><p>Colunas reconhecidas: first_name/nome, last_name/apelido, email, phone/telefone, company/empresa e source/origem. Limite: 1.000 registos por importação.</p><form action={importContactsCsv} className="crm-form"><label className="crm-wide">Conteúdo CSV *<textarea name="csv" required rows={14} maxLength={250000} placeholder={"first_name,last_name,email,phone,company,source\nAna,Silva,ana@empresa.ao,+244900000000,Empresa,Instagram"}/></label><button className="primary">Importar contactos</button></form></section>
 <section className="crm-panel"><h2>Exportação</h2><p>Exporta os contactos da tua organização em CSV, preservando os dados existentes.</p><a className="primary action-link" href="/api/v1/contacts/export">Exportar CSV ↗</a></section></div></WorkspaceShell>;
}
