"use client";
import {useEffect,useRef,useState} from "react";
import {createClient} from "@/lib/supabase/client";
import {defaultSite,mergeSite,type SiteContent} from "@/lib/site";
import {publishSite} from "./actions";

const labels:Record<string,string>={brand:"Marca",name:"Nome",tagline:"Assinatura",logoImage:"Logótipo (imagem)",theme:"Cores do sistema",homeColors:"Cores da página inicial",primary:"Cor principal",secondary:"Cor secundária",accent:"Destaque",background:"Fundo",surface:"Cartões",text:"Texto",muted:"Texto secundário",sidebar:"Menu lateral",radius:"Arredondamento",highlight:"Título destacado",buttonFrom:"Botão (início)",buttonTo:"Botão (fim)",sections:"Secções: ordem e visibilidade",nav:"Menu da página inicial",platform:"Plataforma",modules:"Módulos",training:"Formação",login:"Entrar / Login",hero:"Topo",kicker:"Frase pequena",title:"Título",titleHighlight:"Título destacado",primaryLabel:"Botão principal",primaryLink:"Ligação do botão principal",secondaryLabel:"Botão secundário",secondaryLink:"Ligação do botão secundário",mainImage:"Fotografia principal",sideImage:"Fotografia secundária",chips:"Etiquetas",captionLeft:"Legenda esquerda",captionRight:"Legenda direita",stats:"Faixa de áreas",hub:"Ligação dos módulos",image:"Fotografia",hint:"Instrução",nodes:"Ícones",pipeline:"Funil interactivo",stages:"Etapas",won:"Mensagem de vitória",flow:"Três passos",steps:"Passos",simulator:"Simulador",leads:"Rótulo: contactos",rate:"Rótulo: taxa",ticket:"Rótulo: valor",result:"Rótulo: resultado",items:"Itens",button:"Botão",empty:"Mensagem sem turmas",footer:"Rodapé",link:"Ligação",menu:"Menu interno: ordem, nomes e visibilidade",label:"Nome",visible:"Visível",customCss:"CSS personalizado (avançado)"};
const sectionNames:Record<string,string>={hero:"Topo",stats:"Faixa de áreas",hub:"Ligação dos módulos",pipeline:"Funil interactivo",flow:"Três passos",simulator:"Simulador",modules:"Módulos",training:"Formação"};
type Path=(string|number)[];

function setAt(target:unknown,path:Path,value:unknown):unknown{
 if(!path.length)return value;
 const [head,...rest]=path;
 const copy=(Array.isArray(target)?[...target]:{...(target as object)}) as Record<string|number,unknown>;
 copy[head]=setAt(copy[head],rest,value);
 return copy;
}
const swap=<T,>(list:T[],i:number,j:number)=>{if(j<0||j>=list.length)return list;const next=[...list];[next[i],next[j]]=[next[j],next[i]];return next;};

function ImageField({value,onChange}:{value:string;onChange:(v:string)=>void}){
 const [state,setState]=useState("");
 async function upload(file?:File){
  if(!file)return;
  if(file.size>3*1024*1024){setState("A imagem tem mais de 3 MB.");return;}
  setState("A carregar…");
  const supabase=createClient(),path=`${crypto.randomUUID()}.${file.type.split("/")[1]}`;
  const {error}=await supabase.storage.from("site-media").upload(path,file,{contentType:file.type});
  if(error){setState("Não foi possível carregar a imagem.");return;}
  onChange(supabase.storage.from("site-media").getPublicUrl(path).data.publicUrl);setState("");
 }
 return <span className="image-field">{value&&<img src={value} alt=""/>}<input type="text" value={value} placeholder="/images/… ou https://…" onChange={e=>onChange(e.target.value)}/><input type="file" accept="image/png,image/jpeg,image/webp" onChange={e=>upload(e.target.files?.[0])}/>{state&&<small>{state}</small>}</span>;
}

function Field({name,value,path,change}:{name:string;value:unknown;path:Path;change:(p:Path,v:unknown)=>void}){
 const label=labels[name]??name;
 if(Array.isArray(value)){
  const fixed=name==="sections"||name==="menu";
  return <fieldset><legend>{label}</legend>{value.map((item,i)=><div className="list-item" key={i}>
   <div className="list-tools"><b>{fixed?(sectionNames[(item as {id?:string}).id??""]??(item as {link?:string}).link):`${i+1}`}</b>
    <button type="button" aria-label="Subir" onClick={()=>change(path,swap(value,i,i-1))}>↑</button><button type="button" aria-label="Descer" onClick={()=>change(path,swap(value,i,i+1))}>↓</button>
    {!fixed&&value.length>1&&<button type="button" aria-label="Remover" onClick={()=>change(path,value.filter((_,j)=>j!==i))}>×</button>}</div>
   {typeof item==="string"?<input type="text" value={item} onChange={e=>change([...path,i],e.target.value)}/>:
    Object.entries(item as object).filter(([k])=>!(fixed&&(k==="id"||k==="link"))).map(([k,v])=><Field key={k} name={k} value={v} path={[...path,i,k]} change={change}/>)}
  </div>)}{!fixed&&value.length<12&&<button type="button" className="outline" onClick={()=>change(path,[...value,structuredClone(value[value.length-1])])}>＋ Acrescentar</button>}</fieldset>;
 }
 if(value&&typeof value==="object")return <fieldset><legend>{label}</legend>{Object.entries(value).map(([k,v])=><Field key={k} name={k} value={v} path={[...path,k]} change={change}/>)}</fieldset>;
 if(typeof value==="boolean")return <label className="check"><input type="checkbox" checked={value} onChange={e=>change(path,e.target.checked)}/>{label}</label>;
 if(typeof value==="number")return <label>{label}: {value}<input type="range" min="0" max="40" value={value} onChange={e=>change(path,Number(e.target.value))}/></label>;
 const text=String(value);
 if(path[0]==="theme"||path[0]==="homeColors")return <label className="color">{label}<input type="color" value={text} onChange={e=>change(path,e.target.value)}/></label>;
 if(/image$/i.test(name))return <label>{label}<ImageField value={text} onChange={v=>change(path,v)}/></label>;
 return <label>{label}{name==="customCss"||name==="text"||text.length>60?<textarea rows={name==="customCss"?8:3} value={text} onChange={e=>change(path,e.target.value)}/>:<input type="text" value={text} onChange={e=>change(path,e.target.value)}/>}</label>;
}

export default function SiteEditor({initial,history}:{initial:SiteContent;history:{id:number;saved_at:string;content:unknown}[]}){
 const [content,setContent]=useState(initial);
 const [tab,setTab]=useState<keyof SiteContent>("hero");
 const [status,setStatus]=useState(""),[busy,setBusy]=useState(false),[dirty,setDirty]=useState(false),[narrow,setNarrow]=useState(false);
 const frame=useRef<HTMLIFrameElement>(null);
 const send=()=>frame.current?.contentWindow?.postMessage({type:"site-draft",content},window.location.origin);
 useEffect(send,[content]);
 useEffect(()=>{const ready=(e:MessageEvent)=>{if(e.origin===window.location.origin&&e.data?.type==="preview-ready")send();};window.addEventListener("message",ready);return()=>window.removeEventListener("message",ready);});
 useEffect(()=>{if(!dirty)return;const warn=(e:BeforeUnloadEvent)=>e.preventDefault();window.addEventListener("beforeunload",warn);return()=>window.removeEventListener("beforeunload",warn);},[dirty]);
 const update=(next:SiteContent)=>{setContent(next);setDirty(true);setStatus("");};
 const change=(path:Path,value:unknown)=>update(setAt(content,path,value) as SiteContent);
 async function publish(){
  setBusy(true);
  setStatus("A publicar…");
  try{
   const result=await publishSite(content);
   setStatus(result.message);
   if(result.ok)setDirty(false);
  }catch{
   setStatus("A publicação falhou. As alterações continuam no editor; verifica a ligação e tenta novamente.");
  }finally{
   setBusy(false);
  }
 }
 return <div className="editor">
  <aside className="editor-panel">
   <div className="editor-tabs">{(Object.keys(defaultSite) as (keyof SiteContent)[]).map(k=><button type="button" key={k} aria-pressed={tab===k} onClick={()=>setTab(k)}>{(labels[k]??k).split(":")[0]}</button>)}</div>
   <div className="editor-fields"><Field key={tab} name={tab} value={content[tab]} path={[tab]} change={change}/>
    <button type="button" className="outline" onClick={()=>update({...content,[tab]:defaultSite[tab]})}>Repor o original desta parte</button>
    {history.length>0&&<label>Versões anteriores<select value="" onChange={e=>{const old=history.find(h=>String(h.id)===e.target.value);if(old)update(mergeSite(old.content));}}><option value="">Escolher…</option>{history.map(h=><option key={h.id} value={h.id}>{new Date(h.saved_at).toLocaleString("pt-PT")}</option>)}</select></label>}
   </div>
   <div className="editor-actions"><button type="button" className="primary" onClick={publish} disabled={busy||!dirty}>{busy?"A publicar…":"Publicar alterações"}</button><span role="status" aria-live="polite">{status||(dirty?"Alterações por publicar":"Tudo publicado")}</span></div>
  </aside>
  <div className="editor-preview"><div><button type="button" aria-pressed={!narrow} onClick={()=>setNarrow(false)}>Computador</button><button type="button" aria-pressed={narrow} onClick={()=>setNarrow(true)}>Telemóvel</button></div>
   <iframe ref={frame} src="/admin/preview" title="Pré-visualização" className={narrow?"is-narrow":""}/>
  </div>
 </div>;
}
