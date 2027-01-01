import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { pageKeys } from "@/lib/site-content";
import "../admin.css";
const keys=["home",...pageKeys];
async function client(){const s=await createClient();const {data:{user}}=await s.auth.getUser();if(!user)redirect("/login");const {data}=await s.rpc("is_platform_admin");if(data!==true)redirect("/");return s;}
function keyOf(f:FormData){const k=String(f.get("key"));if(!keys.includes(k)&&!/^pagina-[a-z0-9-]{1,60}$/.test(k))throw new Error("Página inválida");return k;}
async function save(f:FormData){"use server";const s=await client(),key=keyOf(f);
const content:Record<string,unknown>={};
for(const k of ["eyebrow","title","subtitle","description","image","background","foreground","accent","font","pageSize","items","menu"]) content[k]=String(f.get(k)??"").slice(0,k==="items"||k==="menu"?15000:1000);
const {error}=await s.from("site_content").upsert({key,draft:content,updated_at:new Date().toISOString()});if(error)throw new Error("Falha ao guardar");redirect("/admin/gestao?key="+key+"&estado=guardado");}
async function publish(f:FormData){"use server";const s=await client(),key=keyOf(f);
const {data,error}=await s.from("site_content").select("draft").eq("key",key).single();if(error||!data)throw new Error("Guarde primeiro");
const {data:old}=await s.from("site_publications").select("content").eq("key",key).maybeSingle();
if(old){const v=await s.from("site_content_versions").insert({key,content:old.content});if(v.error)throw new Error("Falha no histórico");}
const p=await s.from("site_publications").upsert({key,content:data.draft,updated_at:new Date().toISOString()});if(p.error)throw new Error("Falha ao publicar");redirect("/admin/gestao?key="+key+"&estado=publicado");}
async function restore(f:FormData){"use server";const s=await client(),key=keyOf(f);
const {data,error}=await s.from("site_content_versions").select("content").eq("key",key).eq("id",String(f.get("version"))).single();if(error||!data)throw new Error("Versão indisponível");
const r=await s.from("site_content").upsert({key,draft:data.content,updated_at:new Date().toISOString()});if(r.error)throw new Error("Falha ao recuperar");redirect("/admin/gestao?key="+key+"&estado=recuperado");}
async function createPage(f:FormData){"use server";const s=await client();const slug=String(f.get("slug")??"").toLowerCase().trim();if(!/^[a-z0-9-]{1,60}$/.test(slug))throw new Error("Nome inválido");const key="pagina-"+slug;const {error}=await s.from("site_content").insert({key,draft:{title:slug}});if(error)throw new Error("Página já existente ou indisponível");redirect("/admin/gestao?key="+key);}
export default async function Manager({searchParams}:{searchParams:Promise<{key?:string;estado?:string}>}){
const s=await client(),p=await searchParams,key=keys.includes(p.key??"")||/^pagina-[a-z0-9-]{1,60}$/.test(p.key??"")?p.key!:"home";
const {data:custom}=await s.from("site_content").select("key").like("key","pagina-%");
const allKeys=[...keys,...(custom??[]).map(x=>x.key)];
const [{data},{data:versions}]=await Promise.all([s.from("site_content").select("draft").eq("key",key).maybeSingle(),s.from("site_content_versions").select("id,created_at").eq("key",key).order("created_at",{ascending:false}).limit(30)]);
const d=data?.draft??{};
const fields=[["eyebrow","Etiqueta"],["title","Título"],["subtitle","Subtítulo"],["description","Descrição"],["image","Imagem (URL HTTPS)"],["background","Cor de fundo (#RRGGBB)"],["foreground","Cor do texto (#RRGGBB)"],["accent","Cor de destaque (#RRGGBB)"],["font","Tipografia (system, serif, monospace)"],["pageSize","Itens por página (1–50)"],["items","Itens: um por linha, título | descrição | imagem URL"],["menu","Menu: um por linha, título | /caminho"]];
return <main className="admin-root"><aside className="admin-sidebar"><Link href="/admin" className="admin-brand">Sellmore · Control</Link><div className="admin-sidebar-label">GESTÃO DO SITE</div>{allKeys.map(k=><Link key={k} className={key===k?"admin-nav-active":""} href={"/admin/gestao?key="+k}>{k==="home"?"Página inicial":k}</Link>)}<form action={createPage} style={{display:"grid",gap:6,padding:8}}><input name="slug" placeholder="nova-pagina" required pattern="[a-z0-9-]{1,60}" style={{padding:8,color:"#111"}}/><button type="submit">Criar página</button></form><Link href="/admin">← Administração</Link></aside><section className="admin-main"><header className="admin-topbar"><h1>Editor da plataforma</h1><Link href="/">Ver site</Link></header><div className="admin-content"><div className="admin-panel" style={{padding:24}}><h2>{key==="home"?"Página inicial":key}</h2>{p.estado&&<p role="status">{p.estado==="publicado"?"Publicado":p.estado==="recuperado"?"Versão recuperada como rascunho":"Rascunho guardado"}</p>}
<form action={save} style={{display:"grid",gap:14}}><input type="hidden" name="key" value={key}/>{fields.map(([k,label])=><label key={k} style={{display:"grid",gap:5}}>{label}{["description","items","menu"].includes(k)?<textarea name={k} defaultValue={d[k]??""} rows={4} style={{border:"1px solid #aab1bc",borderRadius:8,padding:10}}/>:<input name={k} defaultValue={d[k]??""} style={{border:"1px solid #aab1bc",borderRadius:8,padding:10}}/>}</label>)}<button className="admin-small-button">Guardar rascunho</button></form>
<form action={publish} style={{marginTop:16}}><input type="hidden" name="key" value={key}/><button className="admin-small-button" disabled={!data}>Publicar rascunho guardado</button></form>
{key.startsWith("pagina-")&&<p>Endereço após publicação: <Link href={"/p/"+key.slice(7)}>/p/{key.slice(7)}</Link></p>}
<h3>Pré-visualização do rascunho guardado</h3><div style={{padding:20,border:"1px solid #aaa",background:/^#[0-9a-f]{6}$/i.test(d.background)?d.background:"#fff",color:/^#[0-9a-f]{6}$/i.test(d.foreground)?d.foreground:"#172234"}}><small>{d.eyebrow}</small><h2>{d.title} {d.subtitle}</h2><p>{d.description}</p></div>
<h3>Histórico</h3>{(versions??[]).map(v=><form key={v.id} action={restore} style={{display:"flex",gap:12,margin:8}}><input type="hidden" name="key" value={key}/><input type="hidden" name="version" value={v.id}/><span>{new Date(v.created_at).toLocaleString("pt-PT")}</span><button>Recuperar como rascunho</button></form>)}</div></div></section></main>;
}
