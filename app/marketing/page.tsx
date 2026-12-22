import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { createMarketingPost, updateMarketingPostStatus, deleteMarketingPost } from "./actions";

const platforms: Record<string, string> = {
  facebook: "Facebook",
  instagram: "Instagram",
  linkedin: "LinkedIn",
  tiktok: "TikTok",
  youtube: "YouTube",
  other: "Outro canal",
};

const statuses: Record<string, string> = {
  draft: "Rascunho",
  ready: "Pronto para publicar",
  scheduled: "Agendado",
  published: "Publicado",
  archived: "Arquivado",
};

function dateLabel(value: string | null) {
  if (!value) return "Sem data definida";
  return new Intl.DateTimeFormat("pt-AO", { dateStyle: "medium", timeStyle: "short", timeZone: "Africa/Luanda" }).format(new Date(value));
}

export default async function MarketingPage({ searchParams }: { searchParams: Promise<{ success?: string; error?: string; platform?: string; status?: string; q?: string }> }) {
  const params = await searchParams;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: membership, error: memberError } = await supabase
    .from("organization_members")
    .select("organization_id")
    .eq("user_id", user.id)
    .limit(1)
    .maybeSingle();

  if (memberError) throw new Error("Não foi possível carregar o espaço de trabalho.");
  if (!membership) redirect("/onboarding");

  const { data: posts, error } = await supabase
    .from("marketing_posts")
    .select("id,title,platform,caption,campaign,media_url,scheduled_at,status,created_at")
    .eq("organization_id", membership.organization_id)
    .order("scheduled_at", { ascending: true, nullsFirst: false })
    .order("created_at", { ascending: false })
    .limit(100);

  if (error) throw new Error("Não foi possível carregar o calendário editorial.");

  const allowedPlatforms = ["facebook", "instagram", "linkedin", "tiktok", "youtube", "other"];
  const allowedStatuses = ["draft", "ready", "scheduled", "published", "archived"];
  const selectedPlatform = allowedPlatforms.includes(params.platform ?? "") ? params.platform! : "";
  const selectedStatus = allowedStatuses.includes(params.status ?? "") ? params.status! : "";
  const query = (params.q ?? "").trim().slice(0, 100).toLocaleLowerCase("pt");
  const allRows = posts ?? [];
  const rows = allRows.filter(post => {
    const matchesPlatform = !selectedPlatform || post.platform === selectedPlatform;
    const matchesStatus = !selectedStatus || post.status === selectedStatus;
    const searchable = [post.title, post.caption, post.campaign].filter(Boolean).join(" ").toLocaleLowerCase("pt");
    return matchesPlatform && matchesStatus && (!query || searchable.includes(query));
  });
  const count = (status: string) => allRows.filter(post => post.status === status).length;

  return <main className="crm-shell">
    <header className="crm-top">
      <Link href="/" className="crm-brand"><span className="brand-symbol" aria-hidden="true"><i/><b/><em/></span>+VENDAS <small>OS</small></Link>
      <nav><Link href="/dashboard">Visão geral</Link><Link href="/crm">CRM</Link><Link className="selected" href="/marketing">Marketing</Link><form action="/auth/signout" method="post"><button type="submit">Sair</button></form></nav>
    </header>
    <section className="crm-content">
      <div className="crm-heading">
        <div><p className="eyebrow">MARKETING & REDES SOCIAIS</p><h1>Calendário editorial<span>.</span></h1><p className="sub">Planeia conteúdos, organiza campanhas e acompanha o estado de cada publicação.</p></div>
        <Link className="crm-back" href="/dashboard">← Painel</Link>
      </div>

      {params.success && <p className="crm-alert success">Conteúdo guardado no calendário.</p>}
      {params.error && <p className="crm-alert error">{params.error === "date" ? "A data indicada não é válida." : params.error === "url" ? "O link de media deve começar por http:// ou https://." : params.error === "delete" ? "Não foi possível eliminar o conteúdo." : params.error === "save" ? "Não foi possível guardar a alteração." : "Verifica os campos e tenta novamente."}</p>}

      <div className="notice"><span>✦</span><div><b>Planeamento de conteúdos ativo.</b><p>Esta primeira versão guarda rascunhos e datas no teu espaço de trabalho. Ainda não publica automaticamente nas redes sociais; isso exige ligar e autorizar cada canal através das respetivas APIs oficiais.</p></div><span className="notice-tag">FASE 1</span></div>

      <div className="crm-stats">
        <article><small>Total de conteúdos</small><strong>{allRows.length}</strong></article>
        <article><small>Rascunhos</small><strong>{count("draft")}</strong></article>
        <article><small>Agendados</small><strong>{count("scheduled")}</strong></article>
        <article><small>Publicados</small><strong>{count("published")}</strong></article>
      </div>

      <section className="crm-panel">
        <div className="crm-panel-head"><div><h2>Adicionar conteúdo</h2><p>Cria um rascunho para uma das tuas redes.</p></div></div>
        <form action={createMarketingPost} className="crm-form">
          <label>Título interno *<input name="title" required minLength={2} maxLength={160} placeholder="Ex.: Campanha de apresentação da marca" /></label>
          <label>Canal<select name="platform" defaultValue="facebook"><option value="facebook">Facebook</option><option value="instagram">Instagram</option><option value="linkedin">LinkedIn</option><option value="tiktok">TikTok</option><option value="youtube">YouTube</option><option value="other">Outro</option></select></label>
          <label>Campanha<input name="campaign" maxLength={120} placeholder="Ex.: Lançamento de dezembro" /></label>
          <label>Data e hora planeadas<input name="scheduled_at" type="datetime-local" /></label>
          <label className="crm-wide">Legenda / texto da publicação<textarea name="caption" rows={5} maxLength={5000} placeholder="Escreve aqui o texto que será usado na publicação." /></label>
          <label className="crm-wide">Link do criativo (opcional)<input name="media_url" type="url" placeholder="https://..." /></label>
          <button className="primary" type="submit">＋ Guardar rascunho</button>
        </form>
      </section>

      <section className="crm-panel crm-list-panel">
        <div className="crm-panel-head"><div><h2>Conteúdos planeados</h2><p>{rows.length} resultados · {allRows.length} registos no total</p></div></div>
        <form method="get" className="marketing-filters">
          <label>Pesquisar<input name="q" type="search" defaultValue={params.q ?? ""} maxLength={100} placeholder="Título, legenda ou campanha" /></label>
          <label>Canal<select name="platform" defaultValue={selectedPlatform}><option value="">Todos os canais</option><option value="facebook">Facebook</option><option value="instagram">Instagram</option><option value="linkedin">LinkedIn</option><option value="tiktok">TikTok</option><option value="youtube">YouTube</option><option value="other">Outro</option></select></label>
          <label>Estado<select name="status" defaultValue={selectedStatus}><option value="">Todos os estados</option><option value="draft">Rascunho</option><option value="ready">Pronto</option><option value="scheduled">Agendado</option><option value="published">Publicado</option><option value="archived">Arquivado</option></select></label>
          <button className="stage-save" type="submit">Filtrar</button><Link className="marketing-clear" href="/marketing">Limpar filtros</Link>
        </form>
        {rows.length ? <div className="crm-table-wrap"><table className="crm-table">
          <thead><tr><th>Conteúdo</th><th>Canal</th><th>Data planeada</th><th>Estado</th><th>Acções</th></tr></thead>
          <tbody>{rows.map(post => <tr key={post.id}>
            <td><b>{post.title}</b>{post.campaign ? <small>{post.campaign}</small> : null}{post.caption ? <small>{post.caption.slice(0, 140)}{post.caption.length > 140 ? "…" : ""}</small> : null}{post.media_url ? <small><a href={post.media_url} target="_blank" rel="noreferrer">Abrir criativo ↗</a></small> : null}</td>
            <td>{platforms[post.platform] ?? post.platform}</td>
            <td>{dateLabel(post.scheduled_at)}</td>
            <td>{statuses[post.status] ?? post.status}</td>
            <td><div className="crm-row-actions"><form action={updateMarketingPostStatus}><input type="hidden" name="id" value={post.id} /><select name="status" defaultValue={post.status} aria-label="Estado do conteúdo"><option value="draft">Rascunho</option><option value="ready">Pronto</option><option value="scheduled">Agendado</option><option value="published">Publicado</option><option value="archived">Arquivado</option></select><button className="stage-save" type="submit">Guardar</button></form><form action={deleteMarketingPost}><input type="hidden" name="id" value={post.id} /><button className="danger-link" type="submit">Eliminar</button></form></div></td>
          </tr>)}</tbody>
        </table></div> : <div className="crm-empty"><span>✳</span><b>Ainda não tens conteúdos planeados.</b><p>Cria o primeiro rascunho para começar a organizar as tuas campanhas.</p></div>}
      </section>
      <footer>+VENDAS OS <span>MARKETING & CRESCIMENTO EMPRESARIAL</span><span>Calendário editorial · Fase 1</span></footer>
    </section>
  </main>;
}
