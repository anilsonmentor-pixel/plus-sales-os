import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { createMarketingPost, updateMarketingPostStatus, deleteMarketingPost } from "./actions";
import WorkspaceShell from "@/app/components/workspace-shell";
import "./marketing.css";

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
function scheduledDateKey(value: string | null) {
  if (!value) return "";
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Luanda", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(new Date(value));
  const get = (type: string) => parts.find(part => part.type === type)?.value ?? "";
  return `${get("year")}-${get("month")}-${get("day")}`;
}

export default async function MarketingPage({ searchParams }: { searchParams: Promise<{ success?: string; error?: string; platform?: string; status?: string; q?: string; view?: string; month?: string; week?: string }> }) {
  const params = await searchParams;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: membership, error: memberError } = await supabase
    .from("organization_members")
    .select("organization_id, role, organizations(name)")
    .eq("user_id", user.id)
    .limit(1)
    .maybeSingle();

  if (memberError) throw new Error("Não foi possível carregar o espaço de trabalho.");
  if (!membership) redirect("/onboarding");

  const { data: posts, error } = await supabase
    .from("marketing_posts")
    .select("id,title,platform,caption,campaign,media_url,media_storage_path,scheduled_at,status,created_at")
    .eq("organization_id", membership.organization_id)
    .order("scheduled_at", { ascending: true, nullsFirst: false })
    .order("created_at", { ascending: false })
    .limit(100);

  if (error) throw new Error("Não foi possível carregar o calendário editorial.");

  const org = Array.isArray(membership.organizations) ? membership.organizations[0] : membership.organizations;
  const displayName = user.user_metadata?.full_name ?? user.email ?? "Utilizador";
  const allowedPlatforms = ["facebook", "instagram", "linkedin", "tiktok", "youtube", "other"];
  const allowedStatuses = ["draft", "ready", "scheduled", "published", "archived"];
  const selectedPlatform = allowedPlatforms.includes(params.platform ?? "") ? params.platform! : "";
  const selectedStatus = allowedStatuses.includes(params.status ?? "") ? params.status! : "";
  const query = (params.q ?? "").trim().slice(0, 100).toLocaleLowerCase("pt");
  const allRows = posts ?? [];
  const displayRows = await Promise.all(allRows.map(async post => {
    let signedMediaUrl: string | null = null;
    if (post.media_storage_path) {
      const { data } = await supabase.storage.from("sellmore-workspace").createSignedUrl(post.media_storage_path, 3600);
      signedMediaUrl = data?.signedUrl ?? null;
    }
    return { ...post, signedMediaUrl };
  }));
  const rows = displayRows.filter(post => {
    const matchesPlatform = !selectedPlatform || post.platform === selectedPlatform;
    const matchesStatus = !selectedStatus || post.status === selectedStatus;
    const searchable = [post.title, post.caption, post.campaign].filter(Boolean).join(" ").toLocaleLowerCase("pt");
    return matchesPlatform && matchesStatus && (!query || searchable.includes(query));
  });
  const count = (status: string) => allRows.filter(post => post.status === status).length;
  const view = params.view === "week" ? "week" : "month";
  const validMonth = /^\d{4}-\d{2}$/.test(params.month ?? "");
  const monthValue = validMonth ? params.month! : new Date().toISOString().slice(0, 7);
  const [year, monthIndex] = monthValue.split("-").map(Number);
  const monthStart = new Date(year, monthIndex - 1, 1);
  const monthTitle = new Intl.DateTimeFormat("pt-AO", { month: "long", year: "numeric" }).format(monthStart);
  const weekInput = /^\d{4}-\d{2}-\d{2}$/.test(params.week ?? "") ? new Date(params.week + "T12:00:00") : new Date();
  const monday = new Date(weekInput);
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
  const makeDateKey = (d: Date) => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
  const daysInMonth = new Date(year, monthIndex, 0).getDate();
  const monthOffset = (monthStart.getDay() + 6) % 7;
  const monthCellCount = Math.ceil((monthOffset + daysInMonth) / 7) * 7;
  const calendarDays = view === "week"
    ? Array.from({ length: 7 }, (_, i) => { const d = new Date(monday); d.setDate(monday.getDate()+i); return { key: makeDateKey(d), day: d.getDate(), inMonth: true }; })
    : Array.from({ length: monthCellCount }, (_, i) => { const day = i - monthOffset + 1; return { key: day > 0 && day <= daysInMonth ? `${monthValue}-${String(day).padStart(2,"0")}` : null, day, inMonth: day > 0 && day <= daysInMonth }; });
  const scheduledRows = allRows.filter(post => !!post.scheduled_at);
  const prevMonth = makeDateKey(new Date(year, monthIndex - 2, 1)).slice(0,7);
  const nextMonth = makeDateKey(new Date(year, monthIndex, 1)).slice(0,7);
  const prevWeek = makeDateKey(new Date(monday.getTime() - 7 * 86400000));
  const nextWeek = makeDateKey(new Date(monday.getTime() + 7 * 86400000));


  return <WorkspaceShell organizationName={org?.name ?? "Minha empresa"} displayName={displayName} role={membership.role}>
    <div className="crm-shell"><section className="crm-content">
      <div className="crm-heading">
        <div><p className="eyebrow">MARKETING & REDES SOCIAIS</p><h1>Calendário editorial<span>.</span></h1><p className="sub">Planeia conteúdos, organiza campanhas e acompanha o estado de cada publicação.</p></div>
        <Link className="crm-back" href="/dashboard">← Painel</Link>
      </div>

      {params.success && <p className="crm-alert success">Conteúdo guardado no calendário.</p>}
      {params.error && <p className="crm-alert error">{params.error === "date" ? "A data indicada não é válida." : params.error === "url" ? "O link de media deve começar por http:// ou https://." : params.error === "media" ? "O ficheiro deve ser uma imagem ou vídeo permitido e ter até 15 MB." : params.error === "delete" ? "Não foi possível eliminar o conteúdo." : params.error === "save" ? "Não foi possível guardar a alteração." : "Verifica os campos e tenta novamente."}</p>}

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
          <label>Estado inicial<select name="status" defaultValue="draft"><option value="draft">Rascunho</option><option value="ready">Pronto para publicar</option><option value="scheduled">Agendado</option></select></label>
          <label>Data e hora planeadas<input name="scheduled_at" type="datetime-local" /></label>
          <label className="crm-wide">Legenda / texto da publicação<textarea name="caption" rows={5} maxLength={5000} placeholder="Escreve aqui o texto que será usado na publicação." /></label>
          <label>Enviar imagem ou vídeo (até 15 MB)<input name="media_file" type="file" accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm"/></label><label>Ou link do criativo<input name="media_url" type="url" placeholder="https://..." /></label>
          <button className="primary" type="submit">＋ Guardar rascunho</button>
        </form>
      </section>

      <section className="crm-panel marketing-calendar-panel">
        <div className="crm-panel-head"><div><h2>Calendário semanal e mensal</h2><p>{view === "month" ? monthTitle : `Semana de ${monday.toLocaleDateString("pt-AO")}`}</p></div><div className="marketing-calendar-switch"><Link href={view==="month"?`/marketing?view=month&month=${prevMonth}`:`/marketing?view=week&week=${prevWeek}`}>← Anterior</Link><Link href={view==="month"?`/marketing?view=month&month=${nextMonth}`:`/marketing?view=week&week=${nextWeek}`}>Seguinte →</Link></div></div>
        <div className="marketing-calendar-toolbar"><Link href={`/marketing?view=month&month=${monthValue}`} aria-current={view==="month"?"page":undefined}>Mês</Link><Link href={`/marketing?view=week&week=${makeDateKey(new Date())}`} aria-current={view==="week"?"page":undefined}>Semana</Link><form method="get"><input type="hidden" name="view" value="week"/><label>Escolher semana<input type="date" name="week" defaultValue={view==="week"?makeDateKey(monday):makeDateKey(new Date())}/></label><button className="stage-save">Ver</button></form></div>
        <div className={`marketing-calendar-grid ${view==="week"?"is-week":"is-month"}`}>
          {["Seg","Ter","Qua","Qui","Sex","Sáb","Dom"].map(day=><b className="marketing-calendar-weekday" key={day}>{day}</b>)}
          {calendarDays.map((day,i)=><article className={`marketing-calendar-day ${day.inMonth?"":"is-muted"}`} key={day.key??`empty-${i}`}><b>{day.day>0?day.day:""}</b>{day.key&&scheduledRows.filter(post=>scheduledDateKey(post.scheduled_at)===day.key).map(post=><div className="marketing-calendar-event" key={post.id}><small>{post.platform}</small><span>{post.title}</span></div>)}</article>)}
        </div>
        <p className="crm-note">O calendário apresenta os conteúdos com data planeada. O estado “Agendado” organiza a agenda, mas não publica automaticamente nas redes.</p>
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
            <td><b>{post.title}</b>{post.campaign ? <small>{post.campaign}</small> : null}{post.caption ? <small>{post.caption.slice(0, 140)}{post.caption.length > 140 ? "…" : ""}</small> : null}{post.signedMediaUrl ? <small><a href={post.signedMediaUrl} target="_blank" rel="noreferrer">Abrir ficheiro privado ↗</a></small> : post.media_url ? <small><a href={post.media_url} target="_blank" rel="noreferrer">Abrir criativo ↗</a></small> : null}</td>
            <td>{platforms[post.platform] ?? post.platform}</td>
            <td>{dateLabel(post.scheduled_at)}</td>
            <td>{statuses[post.status] ?? post.status}</td>
            <td><div className="crm-row-actions"><form action={updateMarketingPostStatus}><input type="hidden" name="id" value={post.id} /><select name="status" defaultValue={post.status} aria-label="Estado do conteúdo"><option value="draft">Rascunho</option><option value="ready">Pronto</option><option value="scheduled">Agendado</option><option value="published">Publicado</option><option value="archived">Arquivado</option></select><button className="stage-save" type="submit">Guardar</button></form><form action={deleteMarketingPost}><input type="hidden" name="id" value={post.id} /><button className="danger-link" type="submit">Eliminar</button></form></div></td>
          </tr>)}</tbody>
        </table></div> : <div className="crm-empty"><span>✳</span><b>Ainda não tens conteúdos planeados.</b><p>Cria o primeiro rascunho para começar a organizar as tuas campanhas.</p></div>}
      </section>
      <footer>+VENDAS OS <span>MARKETING & CRESCIMENTO EMPRESARIAL</span><span>Calendário editorial · Fase 1</span></footer>
    </section></div>
  </WorkspaceShell>;
}
