import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createContact } from "../../crm/actions";
import "../servicos.css";
import "../proposta/proposta.css";
export default async function LeadPage(){
 const supabase=await createClient();
 const {data:{user}}=await supabase.auth.getUser();
 if(!user) redirect("/login");
 const {data:membership,error}=await supabase.from("organization_members").select("organization_id").eq("user_id",user.id).limit(1).maybeSingle();
 if(error) throw new Error("Não foi possível carregar o espaço de trabalho.");
 if(!membership) redirect("/onboarding");
 return <main className="sales-services"><header className="ss-nav"><Link href="/dashboard" className="ss-logo"><span className="brand-symbol" aria-hidden="true"><i/><b/><em/></span>+VENDAS</Link><Link href="/crm">← CRM</Link></header>
 <section className="ss-content"><p className="ss-kicker">COMERCIAL / CAPTAÇÃO</p><h2>Registar potencial cliente</h2><p>Registo interno de um contacto recebido. Após guardar, o contacto aparece no CRM da organização.</p>
 <form className="ss-form" action={createContact}>
 <label>Nome *<input name="first_name" required minLength={2} maxLength={80}/></label>
 <label>Apelido<input name="last_name" maxLength={80}/></label>
 <label>Empresa<input name="company" maxLength={120}/></label>
 <label>Telefone<input name="phone" maxLength={40} type="tel"/></label>
 <label>Email<input name="email" type="email" maxLength={254}/></label>
 <label>Origem do contacto<input name="source" maxLength={80} placeholder="Ex.: indicação, Instagram"/></label>
 <button className="ss-button" type="submit">Guardar no CRM</button>
 </form><p><Link href="/servicos/proposta">Preparar proposta comercial →</Link></p></section></main>;
}