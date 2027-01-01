import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import WorkspaceShell from "@/app/components/workspace-shell";

export const dynamic = "force-dynamic";
const feeds = {
  mundo: "https://news.google.com/rss?hl=pt-PT&gl=PT&ceid=PT:pt-150",
  negocios: "https://news.google.com/rss/search?q=neg%C3%B3cios+economia&hl=pt-PT&gl=PT&ceid=PT:pt-150",
  angola: "https://news.google.com/rss/search?q=Angola&hl=pt-PT&gl=PT&ceid=PT:pt-150",
};
type Topic = keyof typeof feeds;
function decode(s: string) {
  return s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1").replace(/&amp;/g,"&").replace(/&lt;/g,"<").replace(/&gt;/g,">").replace(/&quot;/g,'"').replace(/&#39;|&apos;/g,"'").replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Math.min(Number(n), 0x10ffff)));
}
function field(item: string, tag: string) {
  return decode(item.match(new RegExp("<"+tag+"(?:\\s[^>]*)?>([\\s\\S]*?)</"+tag+">"))?.[1] ?? "").trim();
}
async function news(topic: Topic) {
  try {
    const res = await fetch(feeds[topic], { cache: "no-store", signal: AbortSignal.timeout(8000) });
    if (!res.ok) return null;
    const xml = await res.text();
    return (xml.match(/<item>[\s\S]*?<\/item>/g) ?? []).slice(0, 20).map(item => ({
      title: field(item,"title"), link: field(item,"link"), date: field(item,"pubDate"), source: field(item,"source")
    })).filter(item => item.title && /^https:\/\/news\.google\.com\//.test(item.link));
  } catch { return null; }
}
export default async function NewsPage({searchParams}: {searchParams: Promise<{tema?: string}>}) {
  const supabase = await createClient();
  const {data:{user}} = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const {data:membership} = await supabase.from("organization_members").select("organization_id,role,organizations(name)").eq("user_id",user.id).limit(1).maybeSingle();
  if (!membership) redirect("/onboarding");
  const org = Array.isArray(membership.organizations) ? membership.organizations[0] : membership.organizations;
  const requested = (await searchParams).tema;
  const topic: Topic = requested && Object.prototype.hasOwnProperty.call(feeds,requested) ? requested as Topic : "mundo";
  const items = await news(topic);
  return <WorkspaceShell organizationName={org?.name ?? "Minha empresa"} displayName={user.user_metadata?.full_name ?? user.email ?? "Utilizador"} role={membership.role}>
    <div className="content"><p className="eyebrow">INFORMAÇÃO</p><h1>Notícias<span>.</span></h1>
    <p>Manchetes actualizadas através do feed público do Google News. Abre a notícia para consultar a publicação original.</p>
    <div className="panel-head">{(["mundo","negocios","angola"] as Topic[]).map(t=><Link key={t} href={"/noticias?tema="+t} aria-current={topic===t?"page":undefined}>{t==="negocios"?"Negócios":t==="angola"?"Angola":"Mundo"}</Link>)}</div>
    {!items ? <p>Não foi possível carregar o feed. Tenta novamente mais tarde.</p> : !items.length ? <p>Sem notícias disponíveis neste momento.</p> : items.map((item,i)=><article className="panel" key={i}><h2><a href={item.link} target="_blank" rel="noopener noreferrer">{item.title} ↗</a></h2><p>{item.source} {item.date && "· "+item.date}</p></article>)}
    <p>Fonte: Google News RSS. Os títulos pertencem aos respectivos meios de comunicação.</p></div>
  </WorkspaceShell>;
}
