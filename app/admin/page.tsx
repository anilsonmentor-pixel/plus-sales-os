import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import BrandMark from "@/app/components/brand-mark";
import { approvePlatformAdmin, changePlatformAdminStatus, createAdminInvitation, revokeAdminInvitation } from "./actions";
import "./admin.css";

export default async function AdminPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const params = await searchParams;
  const requestedPage = Math.max(1, Number.parseInt(params.page ?? '1', 10) || 1);
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { data: allowed, error: accessError } = await supabase.rpc("is_platform_admin");
  if (accessError || allowed !== true) redirect("/");

  const [{ data: admins, error: adminsError }, { data: invitations, error: invitesError }, { count: organizationsCount }] = await Promise.all([
    supabase.from("platform_admins").select("user_id,email,role,status,created_at,approved_at").order("created_at", { ascending: false }),
    supabase.from("platform_admin_invitations").select("id,email,role,status,created_at,registered_at").order("created_at", { ascending: false }),
    supabase.from("organizations").select("id", { count: "exact", head: true }),
  ]);
  if (adminsError || invitesError) throw new Error("Não foi possível carregar os dados de administração.");

  const pageSize = 10;
  const totalPages = Math.max(1, Math.ceil((admins ?? []).length / pageSize));
  const currentPage = Math.min(requestedPage, totalPages);
  const visibleAdmins = (admins ?? []).slice((currentPage - 1) * pageSize, currentPage * pageSize);
  const activeCount = (admins ?? []).filter(item => item.status === "active").length;
  const pendingCount = (admins ?? []).filter(item => item.status === "pending").length;

  return <main className="admin-root">
    <aside className="admin-sidebar">
      <Link href="/" className="admin-brand"><BrandMark/><span>Sellmore<small>PLATFORM CONTROL</small></span></Link>
      <div className="admin-sidebar-label">ADMINISTRAÇÃO GLOBAL</div>
      <a className="admin-nav-active" href="#overview">▦ <span>Visão geral</span></a>
      <Link href="/admin/conteudo">▤ <span>Conteúdo do site</span></Link>
      <Link href="/admin/visual">◈ <span>Editor visual global</span></Link>
      <a href="#administrators">♙ <span>Administradores</span></a>
      <a href="#invitations">✉ <span>Convites e validações</span></a>
      <a href="#security">◇ <span>Segurança e acesso</span></a>
      <div className="admin-sidebar-bottom"><span className="admin-status-dot"/> Sessão administrativa activa <small>{user.email}</small><form action="/auth/signout" method="post"><button type="submit">Terminar sessão</button></form></div>
    </aside>
    <section className="admin-main">
      <header className="admin-topbar"><div><span>SELLMORE / CONTROL CENTER</span><h1>Administração da plataforma</h1></div><div className="admin-user"><span className="admin-avatar">{(user.email ?? "A").slice(0,1).toUpperCase()}</span><div><b>{user.email}</b><small>Proprietário da plataforma</small></div></div></header>
      <div className="admin-content" id="overview">
        <div className="admin-welcome"><div><p>PAINEL DE CONTROLO GLOBAL</p><h2>Controlo central.<br/><em>Operação segura.</em></h2><span>Gere acessos administrativos sem misturar a administração global com os espaços de trabalho dos clientes.</span></div><div className="admin-orbit"><div className="admin-orbit-core">+V</div><i>SECURE</i></div></div>
        <div className="admin-stats">
          <article><span>Administradores activos</span><strong>{activeCount}</strong><small>Com acesso à plataforma</small></article>
          <article><span>A aguardar validação</span><strong>{pendingCount}</strong><small>Contas registadas por aprovar</small></article>
          <article><span>Convites registados</span><strong>{(invitations ?? []).filter(i=>i.status !== "revoked").length}</strong><small>Convites pendentes ou em processo</small></article>
          <article><span>Organizações</span><strong>{organizationsCount ?? 0}</strong><small>Espaços de trabalho existentes</small></article>
        </div>

        <section className="admin-panel" id="administrators">
          <div className="admin-section-heading"><div><p>CONTROLO DE PERMISSÕES</p><h3>Administradores da plataforma</h3><span>Os administradores globais são distintos dos proprietários de organizações.</span></div><span className="admin-chip">ACESSO RESTRITO</span></div>
          <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Conta</th><th>Função</th><th>Estado</th><th>Desde</th><th>Acção</th></tr></thead><tbody>
            {visibleAdmins.map(item=><tr key={item.user_id}><td><b>{item.email}</b>{item.role==="owner"&&<small>Proprietário inicial</small>}</td><td>{item.role==="owner"?"Owner":item.role==="support"?"Suporte":"Administrador"}</td><td><span className={`admin-state state-${item.status}`}>{item.status==="active"?"Activo":item.status==="pending"?"Pendente":item.status==="suspended"?"Suspenso":"Revogado"}</span></td><td>{new Date(item.created_at).toLocaleDateString("pt-PT")}</td><td>{item.role==="owner"?<span className="admin-locked">Protegido</span>:item.status==="pending"?<form action={approvePlatformAdmin}><input type="hidden" name="user_id" value={item.user_id}/><button className="admin-small-button" type="submit">Validar acesso</button></form>:<form action={changePlatformAdminStatus}><input type="hidden" name="user_id" value={item.user_id}/><input type="hidden" name="status" value={item.status==="active"?"suspended":"active"}/><button className="admin-text-button" type="submit">{item.status==="active"?"Suspender":"Reactivar"}</button></form>}</td></tr>)}
            {!admins?.length&&<tr><td colSpan={5}>Ainda não existem administradores registados.</td></tr>}
          </tbody></table></div>
          <nav className="admin-pagination" aria-label="Paginação de administradores"><span>Página {currentPage} de {totalPages} · {(admins ?? []).length} registos</span><div>{currentPage > 1 && <Link href={`/admin?page=${currentPage-1}#administrators`}>Anterior</Link>}{currentPage < totalPages && <Link href={`/admin?page=${currentPage+1}#administrators`}>Seguinte</Link>}</div></nav>
        </section>

        <section className="admin-grid">
          <div className="admin-panel" id="invitations">
            <div className="admin-section-heading"><div><p>GESTÃO DE EQUIPA</p><h3>Registar novo convite</h3><span>O acesso só é activado depois do registo da conta e da tua aprovação.</span></div></div>
            <form action={createAdminInvitation} className="admin-invite-form">
              <label>Email do novo administrador<input name="email" type="email" required placeholder="nome@empresa.com"/></label>
              <label>Permissão<select name="role" defaultValue="admin"><option value="admin">Administrador</option><option value="support">Suporte</option></select></label>
              <button type="submit">Registar convite <span>→</span></button>
            </form>
            <p className="admin-note">Este formulário regista o convite na plataforma; não envia email automaticamente. A pessoa deverá criar uma conta Sellmore com o mesmo endereço de email.</p>
            <div className="admin-invite-list">{(invitations ?? []).map(inv=><div key={inv.id}><div><b>{inv.email}</b><small>{inv.role==="support"?"Suporte":"Administrador"} · {new Date(inv.created_at).toLocaleDateString("pt-PT")}</small></div><span className={`admin-state state-${inv.status}`}>{inv.status==="pending"?"A aguardar registo":inv.status==="registered"?"Conta registada":inv.status==="approved"?"Aprovado":"Revogado"}</span>{["pending","registered"].includes(inv.status)&&<form action={revokeAdminInvitation}><input type="hidden" name="invitation_id" value={inv.id}/><button type="submit" className="admin-text-button">Cancelar</button></form>}</div>)}</div>
          </div>
          <div className="admin-panel" id="security">
            <div className="admin-section-heading"><div><p>SEGURANÇA</p><h3>Regras de acesso</h3><span>Separação de responsabilidades no Sellmore.</span></div></div>
            <ul className="admin-security-list"><li><b>Administração global</b><span>Permissões verificadas no servidor e na base de dados.</span></li><li><b>Proprietários de organizações</b><span>Gerem apenas o espaço de trabalho da sua organização.</span></li><li><b>Novos administradores</b><span>Precisam de convite, registo e aprovação manual.</span></li><li><b>Proprietário inicial</b><span>Conta protegida contra suspensão ou revogação pelo painel.</span></li></ul>
          </div>
        </section>
        <footer className="admin-footer">SELLMORE PLATFORM CONTROL <span>ADMINISTRAÇÃO GLOBAL · ACESSO RESTRITO</span></footer>
      </div>
    </section>
  </main>;
}
