import { saveClientIntent } from "./actions";
import BrandMark from "@/app/components/brand-mark";
import Link from "next/link";

const moduleOptions = [
  ["crm", "CRM e gestão de clientes"], ["sales", "Vendas e oportunidades"],
  ["marketing", "Marketing e campanhas"], ["projects", "Projectos e tarefas"],
  ["finance", "Finanças e pagamentos"], ["reports", "Relatórios e indicadores"],
  ["automation", "Automatização de processos"]
] as const;

export default async function ClientIntakePage({searchParams}:{searchParams:Promise<{error?:string}>}) {
  const params = await searchParams;
  return <main className="software-auth sellmore-intake">
    <section className="software-auth-panel intake-panel">
      <div className="software-auth-brand"><BrandMark className="brand-symbol"/><span>Sellmore<small>OPERATING SYSTEM</small></span></div>
      <div className="software-auth-heading">
        <p className="software-auth-kicker">CONFIGURAÇÃO INICIAL · 2 MINUTOS</p>
        <h1>Vamos adaptar o Sellmore ao teu negócio.</h1>
        <p>Responde a estas perguntas para percebermos o que pretendes gerir. As respostas ficam guardadas no teu perfil.</p>
      </div>
      {params.error && <p className="software-auth-error" role="alert">Preenche os campos obrigatórios. Se o erro continuar, tenta novamente.</p>}
      <form action={saveClientIntent} className="software-auth-form intake-form">
        <fieldset className="intent-field"><legend>1. Qual é a tua função?</legend>
          <label><input type="radio" name="role" value="owner" required/> Proprietário(a) / fundador(a)</label>
          <label><input type="radio" name="role" value="manager"/> Gestor(a) / administrador(a)</label>
          <label><input type="radio" name="role" value="sales"/> Vendas / comercial</label>
          <label><input type="radio" name="role" value="operations"/> Operações / projectos</label>
          <label><input type="radio" name="role" value="team_member"/> Membro da equipa</label>
          <label><input type="radio" name="role" value="exploring"/> Ainda estou a explorar</label>
        </fieldset>
        <fieldset className="intent-field"><legend>2. Em que área actua o teu negócio?</legend>
          <label><input type="radio" name="businessType" value="services" required/> Serviços</label>
          <label><input type="radio" name="businessType" value="retail"/> Comércio / retalho</label>
          <label><input type="radio" name="businessType" value="education"/> Educação / formação</label>
          <label><input type="radio" name="businessType" value="technology"/> Tecnologia</label>
          <label><input type="radio" name="businessType" value="consulting"/> Consultoria</label>
          <label><input type="radio" name="businessType" value="other"/> Outra área / projecto pessoal</label>
        </fieldset>
        <fieldset className="intent-field"><legend>3. Qual é o teu principal objectivo?</legend>
          <label><input type="radio" name="goal" value="get_clients" required/> Conseguir mais clientes</label>
          <label><input type="radio" name="goal" value="increase_sales"/> Aumentar as vendas</label>
          <label><input type="radio" name="goal" value="manage_customers"/> Organizar clientes e contactos</label>
          <label><input type="radio" name="goal" value="manage_projects"/> Gerir projectos e equipas</label>
          <label><input type="radio" name="goal" value="organize_finance"/> Acompanhar finanças e pagamentos</label>
          <label><input type="radio" name="goal" value="centralize_operations"/> Centralizar a operação</label>
          <label><input type="radio" name="goal" value="explore"/> Conhecer as funcionalidades</label>
        </fieldset>
        <fieldset className="intent-field"><legend>4. Que áreas queres utilizar? <small>Escolhe pelo menos uma.</small></legend>
          {moduleOptions.map(([value,label])=><label key={value}><input type="checkbox" name="modules" value={value}/>{label}</label>)}
        </fieldset>
        <fieldset className="intent-field"><legend>5. Quantas pessoas vão utilizar a plataforma?</legend>
          <label><input type="radio" name="teamSize" value="solo" required/> Apenas eu</label>
          <label><input type="radio" name="teamSize" value="2-5"/> 2 a 5 pessoas</label>
          <label><input type="radio" name="teamSize" value="6-20"/> 6 a 20 pessoas</label>
          <label><input type="radio" name="teamSize" value="21+"/> Mais de 20 pessoas</label>
        </fieldset>
        <label className="intake-challenge">6. Qual é o maior desafio que queres resolver? <small>Opcional</small>
          <textarea name="challenge" rows={3} maxLength={1000} placeholder="Descreve brevemente o que precisas de melhorar…"/>
        </label>
        <button className="software-auth-submit" type="submit">Guardar respostas e continuar <span>→</span></button>
      </form>
      <p className="software-auth-foot">As respostas são utilizadas para personalizar a tua experiência. Não alteram nem eliminam os dados existentes.</p>
      <p className="software-auth-switch"><Link href="/auth/signout">Terminar sessão</Link></p>
    </section>
    <footer className="software-auth-footer"><span>Sellmore OS</span><span>CONFIGURAÇÃO INICIAL</span></footer>
  </main>;
}
