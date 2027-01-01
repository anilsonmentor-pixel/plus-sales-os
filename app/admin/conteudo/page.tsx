import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

async function adminClient() {
  const s = await createClient();
  const {data:{user}} = await s.auth.getUser();
  if (!user) redirect("/login");
  const {data:allowed} = await s.rpc("is_platform_admin");
  if (allowed !== true) redirect("/");
  return s;
}
async function save(form: FormData) {
  "use server";
  const s = await adminClient();
  const content = Object.fromEntries(["eyebrow","title","subtitle","description","image"].map(k=>[k,String(form.get(k) ?? "").trim().slice(0,1000)]));
  const {error} = await s.from("site_content").upsert({key:"home",draft:content,updated_at:new Date().toISOString()});
  if(error) throw new Error("Não foi possível guardar o rascunho.");
  redirect("/admin/conteudo?estado=guardado");
}
async function publish() {
  "use server";
  const s = await adminClient();
  const {data,error} = await s.from("site_content").select("draft").eq("key","home").single();
  if(error || !data) throw new Error("Guarda primeiro o rascunho.");
  const result = await s.from("site_publications").upsert({key:"home",content:data.draft,updated_at:new Date().toISOString()});
  if(result.error) throw new Error("Não foi possível publicar.");
  redirect("/admin/conteudo?estado=publicado");
}
export default async function ContentEditor({searchParams}:{searchParams:Promise<{estado?:string}>}) {
  const s=await adminClient();
  const {data,error}=await s.from("site_content").select("draft,updated_at").eq("key","home").maybeSingle();
  if(error) throw new Error("Não foi possível carregar o editor.");
  const d=data?.draft ?? {};
  const status=(await searchParams).estado;
  const fields=[["eyebrow","Etiqueta superior","Gestão empresarial · Sellmore OS"],["title","Título principal","O teu negócio."],["subtitle","Destaque do título","Em movimento."],["description","Descrição","Clientes, vendas, marketing, projectos e informação organizados num espaço de trabalho."],["image","URL da imagem principal","https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=1600&q=88"]];
  return <main style={{maxWidth:900,margin:"40px auto",padding:24}}><Link href="/admin">← Administração</Link><h1>Editor do site público</h1><p>Homepage · Conteúdo principal</p>{status&&<p role="status">{status==="publicado"?"Conteúdo publicado.":"Rascunho guardado."}</p>}
  <form action={save} style={{display:"grid",gap:16}}>{fields.map(([key,label,placeholder])=><label key={key} style={{display:"grid",gap:6}}>{label}<input name={key} defaultValue={d[key] ?? ""} placeholder={placeholder} maxLength={1000} style={{padding:12,border:"1px solid #888",borderRadius:8}}/></label>)}<button style={{padding:12}} type="submit">Guardar rascunho</button></form>
  <form action={publish} style={{marginTop:20}}><button disabled={!data} style={{padding:12}} type="submit">Publicar rascunho guardado</button></form><p><Link href="/">Ver site público</Link></p></main>;
}
