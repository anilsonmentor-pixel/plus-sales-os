import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import WorkspaceShell from "@/app/components/workspace-shell";
import ThemeEditor from "@/app/components/theme-editor";
import { updateProfile } from "./actions";
import "./settings.css";

export default async function SettingsPage({searchParams}:{searchParams:Promise<{success?:string;error?:string}>}) {
 const params=await searchParams,supabase=await createClient();
 const {data:{user}}=await supabase.auth.getUser();
 if(!user) redirect("/login");
 const {data:membership}=await supabase.from("organization_members").select("organization_id,role,organizations(name)").eq("user_id",user.id).limit(1).maybeSingle();
 if(!membership) redirect("/onboarding");
 const org=Array.isArray(membership.organizations)?membership.organizations[0]:membership.organizations;
 const displayName=user.user_metadata?.full_name??user.email??"Utilizador";
 return <WorkspaceShell organizationName={org?.name??"Minha empresa"} displayName={displayName} role={membership.role}>
  <div className="settings-page">
   <div className="settings-heading"><p className="eyebrow">CONTA E ORGANIZAÇÃO</p><h1>Definições<span>.</span></h1><p>Gere o teu perfil, o espaço de trabalho e a identidade visual de toda a plataforma.</p></div>
   {params.success&&<p className="settings-feedback success">Perfil actualizado com sucesso.</p>}
   {params.error&&<p className="settings-feedback error">{params.error==="validation"?"O nome deve conter entre 2 e 100 caracteres.":"Não foi possível guardar as alterações. Tenta novamente."}</p>}
   <section className="settings-card visual-settings-card"><ThemeEditor organizationId={membership.organization_id}/></section>
   <div className="settings-grid" style={{marginTop:18}}>
    <section className="settings-card"><div className="settings-card-head"><span>01</span><div><h2>Perfil pessoal</h2><p>Informações associadas à tua conta autenticada.</p></div></div>
     <form action={updateProfile} className="settings-form"><label>Nome de apresentação<input name="full_name" defaultValue={user.user_metadata?.full_name??""} minLength={2} maxLength={100} required placeholder="O teu nome"/></label><label>Email<input value={user.email??""} readOnly aria-readonly="true"/></label><button type="submit">Guardar perfil <span>↗</span></button></form>
    </section>
    <section className="settings-card"><div className="settings-card-head"><span>02</span><div><h2>Espaço de trabalho</h2><p>Organização e permissões actuais.</p></div></div>
     <dl className="settings-details"><div><dt>Organização</dt><dd>{org?.name??"Minha empresa"}</dd></div><div><dt>Função</dt><dd>{membership.role}</dd></div><div><dt>Identificador da organização</dt><dd>{membership.organization_id}</dd></div><div><dt>Estado de autenticação</dt><dd><span className="settings-status">Sessão autenticada</span></dd></div></dl>
     <p className="settings-note">As permissões de acesso são geridas pela organização. Alterações de função e acesso não são disponibilizadas neste ecrã.</p>
    </section>
   </div>
   <section className="settings-card" style={{marginTop:18}}><div className="settings-card-head"><span>03</span><div><h2>Estado do produto</h2><p>Informação operacional da aplicação.</p></div></div>
    <dl className="settings-details"><div><dt>Produto</dt><dd>+VENDAS Operating System</dd></div><div><dt>Modelo</dt><dd>Software empresarial multi-organização</dd></div><div><dt>Dados</dt><dd>Supabase · PostgreSQL</dd></div><div><dt>Aplicação</dt><dd>Next.js · Vercel</dd></div></dl>
   </section>
  </div>
 </WorkspaceShell>;
}
