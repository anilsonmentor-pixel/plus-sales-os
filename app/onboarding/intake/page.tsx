import { saveClientIntent, saveClientIntentDraft } from "./actions";
import { createClient } from "@/lib/supabase/server";
import BrandMark from "@/app/components/brand-mark";
import Link from "next/link";

const moduleOptions = [
  ["crm", "CRM e gestão de clientes"], ["sales", "Vendas e oportunidades"],
  ["marketing", "Marketing e campanhas"], ["projects", "Projectos e tarefas"],
  ["finance", "Finanças e pagamentos"], ["reports", "Relatórios e indicadores"],
  ["automation", "Automatização de processos"]
] as const;

export default async function ClientIntakePage({searchParams}:{searchParams:Promise<{error?:string; saved?:string}>}) {
  const params = await searchParams;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const draft = user?.user_metadata?.sellmore_intake_draft ?? {};
  return <main className="software-auth sellmore-intake">
    <section className="software-auth-panel intake-panel">
      <div className="software-auth-brand"><BrandMark className="brand-symbol"/><span>Sellmore<small>OPERATING SYSTEM</small></span></div>
      <div className="software-auth-heading">
        <p className="software-auth-kicker">CONFIGURAÇÃO INICIAL · 2 MINUTOS</p>
        <h1>Vamos adaptar o Sellmore ao teu negócio.</h1>
        <p>Responde a estas perguntas para percebermos o que pretendes gerir. As respostas ficam guardadas no teu perfil.</p>
      </div>
      {params.error && <p className="software-auth-error" role="alert">{params.error === "save" ? "Não foi possível guardar. Tenta novamente." : "Preenche os campos obrigatórios para continuar."}</p>}
      {params.saved === "draft" && <p className="software-auth-success" role="status">Rascunho guardado. Podes voltar mais tarde e continuar de onde paraste.</p>}
      <form action={saveClientIntent} className="software-auth-form intake-form">
        <fieldset className="intent-field"><legend>1. Qual é a tua função?</legend>
          <label><input type="radio" name="role" value="owner" required defaultChecked={draft.role === "owner"}/> Proprietário(a) / fundador(a)</label>
          <label><input type="radio" name="role" value="manager" defaultChecked={draft.role === "manager"}/> Gestor(a) / administrador(a)</label>
          <label><input type="radio" name="role" value="sales" defaultChecked={draft.role === "sales"}/> Vendas / comercial</label>
          <label><input type="radio" name="role" value="operations" defaultChecked={draft.role === "operations"}/> Operações / projectos</label>
          <label><input type="radio" name="role" value="team_member" defaultChecked={draft.role === "team_member"}/> Membro da equipa</label>
          <label><input type="radio" name="role" value="exploring" defaultChecked={draft.role === "exploring"}/> Ainda estou a explorar</label>
        </fieldset>
        <fieldset className="intent-field"><legend>2. Em que área actua o teu negócio?</legend>
          <label><input type="radio" name="businessType" value="services" required defaultChecked={draft.business_type === "services"}/> Serviços</label>
          <label><input type="radio" name="businessType" value="retail" defaultChecked={draft.business_type === "retail"}/> Comércio / retalho</label>
          <label><input type="radio" name="businessType" value="education" defaultChecked={draft.business_type === "education"}/> Educação / formação</label>
          <label><input type="radio" name="businessType" value="technology" defaultChecked={draft.business_type === "technology"}/> Tecnologia</label>
          <label><input type="radio" name="businessType" value="consulting" defaultChecked={draft.business_type === "consulting"}/> Consultoria</label>
          <label><input type="radio" name="businessType" value="other" defaultChecked={draft.business_type === "other"}/> Outra área / projecto pessoal</label>
        </fieldset>
        <fieldset className="intent-field"><legend>3. Qual é o teu principal objectivo?</legend>
          <label><input type="radio" name="goal" value="get_clients" required defaultChecked={draft.primary_goal === "get_clients"}/> Conseguir mais clientes</label>
          <label><input type="radio" name="goal" value="increase_sales" defaultChecked={draft.primary_goal === "increase_sales"}/> Aumentar as vendas</label>
          <label><input type="radio" name="goal" value="manage_customers" defaultChecked={draft.primary_goal === "manage_customers"}/> Organizar clientes e contactos</label>
          <label><input type="radio" name="goal" value="manage_projects" defaultChecked={draft.primary_goal === "manage_projects"}/> Gerir projectos e equipas</label>
          <label><input type="radio" name="goal" value="organize_finance" defaultChecked={draft.primary_goal === "organize_finance"}/> Acompanhar finanças e pagamentos</label>
          <label><input type="radio" name="goal" value="centralize_operations" defaultChecked={draft.primary_goal === "centralize_operations"}/> Centralizar a operação</label>
          <label><input type="radio" name="goal" value="explore" defaultChecked={draft.primary_goal === "explore"}/> Conhecer as funcionalidades</label>
        </fieldset>
        <fieldset className="intent-field"><legend>4. Que áreas queres utilizar? <small>Escolhe pelo menos uma.</small></legend>
          {moduleOptions.map(([value,label])=><label key={value}><input type="checkbox" name="modules" value={value} defaultChecked={Array.isArray(draft.modules) && draft.modules.includes(value)}/>{label}</label>)}
        </fieldset>
        <fieldset className="intent-field"><legend>5. Quantas pessoas vão utilizar a plataforma?</legend>
          <label><input type="radio" name="teamSize" value="solo" required defaultChecked={draft.team_size === "solo"}/> Apenas eu</label>
          <label><input type="radio" name="teamSize" value="2-5" defaultChecked={draft.team_size === "2-5"}/> 2 a 5 pessoas</label>
          <label><input type="radio" name="teamSize" value="6-20" defaultChecked={draft.team_size === "6-20"}/> 6 a 20 pessoas</label>
          <label><input type="radio" name="teamSize" value="21+" defaultChecked={draft.team_size === "21+"}/> Mais de 20 pessoas</label>
        </fieldset>
        <label className="intake-challenge">6. Qual é o maior desafio que queres resolver? <small>Opcional</small>
          <textarea name="challenge" rows={3} maxLength={1000} defaultValue={draft.main_challenge ?? ""} placeholder="Descreve brevemente o que precisas de melhorar…"/>
        </label>
        <div className="intake-actions">
          <button className="software-auth-submit" type="submit">Guardar respostas e continuar <span>→</span></button>
          <button className="software-auth-submit intake-draft-button" type="submit" formAction={saveClientIntentDraft} formNoValidate>Guardar rascunho</button>
        </div>
      </form>
      <p className="software-auth-foot">As respostas são utilizadas para personalizar a tua experiência. Não alteram nem eliminam os dados existentes.</p>
      <p className="software-auth-switch"><Link href="/auth/signout">Terminar sessão</Link></p>
    </section>
    <footer className="software-auth-footer"><span>Sellmore OS</span><span>CONFIGURAÇÃO INICIAL</span></footer>
  </main>;
}
