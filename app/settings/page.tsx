import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import WorkspaceShell from "@/app/components/workspace-shell";
import { saveWorkspaceSettings } from "./actions";

type Settings = {
  brand?: { display_name?: string; logo_url?: string; primary_color?: string; accent_color?: string };
  workspace?: { language?: string; timezone?: string; currency?: string; date_format?: string };
  modules?: { crm?: boolean; projects?: boolean; marketing?: boolean; finance?: boolean; integrations?: boolean };
  notifications?: { email?: boolean; in_app?: boolean; weekly_summary?: boolean };
  public?: { website?: string; support_email?: string; description?: string };
};

export default async function SettingsPage({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  const params = await searchParams;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: membership } = await supabase
    .from("organization_members")
    .select("organization_id,role,organizations(name)")
    .eq("user_id", user.id)
    .limit(1)
    .maybeSingle();
  if (!membership) redirect("/onboarding");
  const organization = Array.isArray(membership.organizations) ? membership.organizations[0] : membership.organizations;
  const { data: row } = await supabase
    .from("organization_settings")
    .select("settings,updated_at")
    .eq("organization_id", membership.organization_id)
    .maybeSingle();
  const settings = (row?.settings ?? {}) as Settings;
  const brand = settings.brand ?? {};
  const workspace = settings.workspace ?? {};
  const modules = settings.modules ?? {};
  const notifications = settings.notifications ?? {};
  const publicSettings = settings.public ?? {};
  const canEdit = ["owner", "admin"].includes(membership.role);

  return <WorkspaceShell organizationName={organization?.name ?? "Minha empresa"} displayName={user.user_metadata?.full_name ?? user.email ?? "Utilizador"} role={membership.role}>
    <div className="settings-page">
      <header className="settings-header"><div><div className="crumb">Workspace <span>/</span> Definições</div><h1>Centro de controlo<span>.</span></h1><p>Personaliza a experiência, a identidade e o funcionamento do teu espaço.</p></div><div className="settings-header-actions"><Link href="/dashboard">Voltar ao workspace</Link></div></header>
      {params.saved && <div className="settings-alert success">Alterações guardadas com sucesso.</div>}
      {params.error === "permission" && <div className="settings-alert error">Apenas proprietários e administradores podem alterar as definições.</div>}
      {params.error === "validation" && <div className="settings-alert error">Verifica os campos: cores, URLs, email e preferências seleccionadas.</div>}
      {params.error === "save" && <div className="settings-alert error">Não foi possível guardar. Confirma a configuração da base de dados e tenta novamente.</div>}
      {!canEdit && <div className="settings-alert">Estás em modo de consulta. Solicita ao proprietário ou administrador para alterar as definições.</div>}
      <form action={saveWorkspaceSettings} className="settings-layout">
        <aside className="settings-index"><p>CONFIGURAÇÕES</p><a href="#identity">Identidade</a><a href="#workspace">Preferências</a><a href="#modules">Módulos</a><a href="#notifications">Notificações</a><a href="#public">Presença pública</a><a href="#security">Acesso e segurança</a><div className="settings-index-note"><b>Controlo por função</b><span>As alterações gerais ficam disponíveis apenas para proprietários e administradores.</span></div></aside>
        <div className="settings-sections">
          <section className="settings-card" id="identity"><div className="settings-card-heading"><span>01</span><div><h2>Identidade e marca</h2><p>Define como a tua organização aparece dentro do +VENDAS.</p></div></div>
            <label>Nome da organização<input name="organization_name" defaultValue={organization?.name ?? ""} required minLength={2} maxLength={120} disabled={!canEdit}/></label>
            <label>Nome de apresentação<input name="display_name" defaultValue={brand.display_name ?? ""} maxLength={120} placeholder="Nome público ou abreviado" disabled={!canEdit}/></label>
            <label>URL do logótipo<input name="logo_url" type="url" defaultValue={brand.logo_url ?? ""} placeholder="https://..." disabled={!canEdit}/></label>
            <div className="settings-field-grid"><label>Cor principal<div className="settings-color"><input name="primary_color" type="color" defaultValue={brand.primary_color ?? "#172b4d"} disabled={!canEdit}/><code>{brand.primary_color ?? "#172b4d"}</code></div></label><label>Cor de destaque<div className="settings-color"><input name="accent_color" type="color" defaultValue={brand.accent_color ?? "#315efb"} disabled={!canEdit}/><code>{brand.accent_color ?? "#315efb"}</code></div></label></div>
          </section>
          <section className="settings-card" id="workspace"><div className="settings-card-heading"><span>02</span><div><h2>Preferências do workspace</h2><p>Idioma, moeda e formatos usados na plataforma.</p></div></div>
            <div className="settings-field-grid"><label>Idioma<select name="language" defaultValue={workspace.language ?? "pt"} disabled={!canEdit}><option value="pt">Português</option><option value="en">English</option><option value="fr">Français</option><option value="es">Español</option></select></label><label>Moeda principal<select name="currency" defaultValue={workspace.currency ?? "AOA"} disabled={!canEdit}><option value="AOA">Kwanza (AOA)</option><option value="USD">Dólar (USD)</option><option value="EUR">Euro (EUR)</option></select></label><label>Fuso horário<input name="timezone" defaultValue={workspace.timezone ?? "Africa/Luanda"} disabled={!canEdit}/></label><label>Formato de data<select name="date_format" defaultValue={workspace.date_format ?? "DD/MM/YYYY"} disabled={!canEdit}><option>DD/MM/YYYY</option><option>MM/DD/YYYY</option><option>YYYY-MM-DD</option></select></label></div>
          </section>
          <section className="settings-card" id="modules"><div className="settings-card-heading"><span>03</span><div><h2>Módulos e ferramentas</h2><p>Escolhe quais áreas ficam activas no workspace. A desactivação visual não elimina dados.</p></div></div>
            <div className="settings-toggle-list">
              {([["module_crm","CRM e vendas","Contactos, leads e oportunidades",modules.crm],["module_projects","Projectos","Planeamento, tarefas e entregas",modules.projects],["module_marketing","Marketing","Conteúdos e campanhas",modules.marketing],["module_finance","Financeiro","Pagamentos e acompanhamento financeiro",modules.finance],["module_integrations","Integrações","API, aplicações e webhooks",modules.integrations]] as [string,string,string,boolean|undefined][]).map(([name,title,desc,enabled])=><label className="settings-toggle" key={name}><span><b>{title}</b><small>{desc}</small></span><input type="checkbox" name={name} defaultChecked={enabled ?? true} disabled={!canEdit}/><i/></label>)}
            </div>
          </section>
          <section className="settings-card" id="notifications"><div className="settings-card-heading"><span>04</span><div><h2>Notificações</h2><p>Define as preferências de comunicação do workspace.</p></div></div>
            <div className="settings-toggle-list">
              {([["notify_email","Notificações por email","Alertas e actualizações importantes",notifications.email],["notify_in_app","Notificações na plataforma","Actividade e avisos dentro do workspace",notifications.in_app],["notify_weekly","Resumo semanal","Relatório periódico de actividade",notifications.weekly_summary]] as [string,string,string,boolean|undefined][]).map(([name,title,desc,enabled])=><label className="settings-toggle" key={name}><span><b>{title}</b><small>{desc}</small></span><input type="checkbox" name={name} defaultChecked={enabled ?? (name!=="notify_weekly")} disabled={!canEdit}/><i/></label>)}
            </div>
          </section>
          <section className="settings-card" id="public"><div className="settings-card-heading"><span>05</span><div><h2>Presença pública</h2><p>Informações usadas nas futuras páginas públicas e integrações.</p></div></div>
            <label>Website<input name="website" type="url" defaultValue={publicSettings.website ?? ""} placeholder="https://..." disabled={!canEdit}/></label>
            <label>Email de suporte<input name="support_email" type="email" defaultValue={publicSettings.support_email ?? ""} placeholder="suporte@empresa.com" disabled={!canEdit}/></label>
            <label>Descrição da organização<textarea name="description" rows={3} maxLength={500} defaultValue={publicSettings.description ?? ""} placeholder="Apresenta brevemente a tua organização..." disabled={!canEdit}/></label>
          </section>
          <section className="settings-card" id="security"><div className="settings-card-heading"><span>06</span><div><h2>Acesso e segurança</h2><p>Os controlos sensíveis não podem ser contornados pelas preferências visuais.</p></div></div>
            <div className="settings-security-row"><div><b>Função actual</b><small>{membership.role}</small></div><span className="settings-role">{canEdit ? "Administrador" : "Membro · consulta"}</span></div>
            <div className="settings-security-row"><div><b>Autenticação</b><small>Gerida pelo Supabase Auth. As credenciais nunca são guardadas nesta página.</small></div><Link href="/login">Gestão de sessão ↗</Link></div>
            <div className="settings-security-row"><div><b>API e tokens</b><small>Centro de programadores e credenciais de aplicações.</small></div><span className="settings-coming">A implementar</span></div>
          </section>
          {canEdit && <div className="settings-savebar"><span>As alterações são guardadas no espaço da tua organização.</span><button type="submit">Guardar alterações <b>↗</b></button></div>}
        </div>
      </form>
      <footer className="settings-footer">+VENDAS OS <span>CONFIGURAÇÃO CENTRALIZADA · CONTROLO DO WORKSPACE</span></footer>
    </div>
  </WorkspaceShell>;
}
