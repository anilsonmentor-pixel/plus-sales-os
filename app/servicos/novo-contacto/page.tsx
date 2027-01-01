import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createContact } from "../../crm/actions";
import WorkspaceShell from "@/app/components/workspace-shell";
import "../servicos.css";
import "../proposta/proposta.css";

export default async function LeadPage(){
 const supabase=await createClient();
 const {data:{user}}=await supabase.auth.getUser();
 if(!user) redirect("/login");
 const {data:membership,error}=await supabase.from("organization_members")
  .select("organization_id,role,organizations(name)")
  .eq("user_id",user.id).limit(1).maybeSingle();
 if(error) throw new Error("Não foi possível carregar o espaço de trabalho.");
 if(!membership) redirect("/onboarding");
 const org=Array.isArray(membership.organizations)?membership.organizations[0]:membership.organizations;
 const displayName=user.user_metadata?.full_name??user.email??"Utilizador";
 return <WorkspaceShell organizationName={org?.name??"Minha empresa"} displayName={displayName} role={membership.role}>
  <div className="sales-services ss-internal-page">
   <section className="ss-content">
    <p className="ss-kicker">COMERCIAL / CAPTAÇÃO</p>
    <h2>Registar potencial cliente</h2>
    <p>Registo interno de um contacto recebido. Após guardar, o contacto aparece no CRM da organização.</p>
    <form className="ss-form" action={createContact}>
     <label>Nome *<input name="first_name" required minLength={2} maxLength={80}/></label>
     <label>Apelido<input name="last_name" maxLength={80}/></label>
     <label>Empresa<input name="company" maxLength={120}/></label>
     <label>Telefone<input name="phone" maxLength={40} type="tel"/></label>
     <label>Email<input name="email" type="email" maxLength={254}/></label>
     <label>Origem do contacto<input name="source" maxLength={80} placeholder="Ex.: indicação, Instagram"/></label>
     <button className="ss-button" type="submit">Guardar no CRM</button>
    </form>
    <p><Link href="/crm">← Voltar ao CRM</Link> · <Link href="/servicos/proposta">Preparar proposta comercial →</Link></p>
   </section>
  </div>
 </WorkspaceShell>;
}
