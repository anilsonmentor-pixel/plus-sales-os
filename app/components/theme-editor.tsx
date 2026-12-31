"use client";
import {useEffect,useState} from "react";
import {createClient} from "@/lib/supabase/client";
import {VISUAL_THEME_KEY,VISUAL_THEME_DEFAULTS,applyVisualTheme} from "./theme-runtime";

const colorFields=[
 ["--ui-primary","Cor principal"],["--ui-secondary","Cor secundária"],["--ui-accent","Cor de destaque"],
 ["--ui-bg","Fundo geral"],["--ui-surface","Cartões e painéis"],["--ui-surface-2","Superfície secundária"],
 ["--ui-text","Texto principal"],["--ui-muted","Texto secundário"],["--ui-border","Linhas e contornos"],
 ["--ui-sidebar","Fundo do menu"],["--ui-sidebar-text","Texto do menu"],
 ["--ui-gradient-a","Gradiente — início"],["--ui-gradient-b","Gradiente — fim"],
 ["--ui-success","Estado de sucesso"],["--ui-warning","Estado de atenção"],["--ui-danger","Estado de erro"]
] as const;
const initial={...VISUAL_THEME_DEFAULTS,motionEnabled:"true"};
export default function ThemeEditor({organizationId}:{organizationId:string}){
 const [theme,setTheme]=useState<Record<string,string>>(initial);
 const [saved,setSaved]=useState(false);
 const [busy,setBusy]=useState(false);
 const [message,setMessage]=useState("");
 useEffect(()=>{
  let active=true;
  async function load(){
   const supabase=createClient();
   const {data,error}=await supabase.from("organization_settings").select("visual_theme").eq("organization_id",organizationId).maybeSingle();
   if(!active)return;
   if(!error&&data?.visual_theme&&typeof data.visual_theme==="object"){
    const next={...initial,...data.visual_theme};
    setTheme(next);applyVisualTheme(next);
    try{localStorage.setItem(VISUAL_THEME_KEY,JSON.stringify(next));}catch{}
   }else{
    try{const raw=localStorage.getItem(VISUAL_THEME_KEY);if(raw){const next={...initial,...JSON.parse(raw)};setTheme(next);applyVisualTheme(next);}}catch{}
   }
  }
  void load();
  return()=>{active=false;};
 },[organizationId]);
 function change(key:string,value:string){const next={...theme,[key]:value};setTheme(next);applyVisualTheme(next);setSaved(false);setMessage("");}
 async function save(){
  setBusy(true);setMessage("");
  try{
   const supabase=createClient();
   const {data:{user},error:userError}=await supabase.auth.getUser();
   if(userError||!user)throw new Error("A sessão expirou. Entra novamente.");
   const {error}=await supabase.from("organization_settings").upsert({
    organization_id:organizationId,visual_theme:theme,updated_by:user.id,updated_at:new Date().toISOString()
   },{onConflict:"organization_id"});
   if(error)throw error;
   try{localStorage.setItem(VISUAL_THEME_KEY,JSON.stringify(theme));}catch{}
   setSaved(true);setMessage("Personalização sincronizada com o espaço de trabalho.");
  }catch(error){
   setSaved(false);setMessage(error instanceof Error?error.message:"Não foi possível sincronizar. Confirma se tens perfil de proprietário ou administrador.");
  }finally{setBusy(false);}
 }
 async function reset(){
  setBusy(true);setMessage("");
  try{
   const supabase=createClient();
   const {error}=await supabase.from("organization_settings").delete().eq("organization_id",organizationId);
   if(error)throw error;
   const next={...initial};setTheme(next);applyVisualTheme(next);
   try{localStorage.removeItem(VISUAL_THEME_KEY);}catch{}
   setSaved(false);setMessage("Identidade visual original reposta para esta organização.");
  }catch(error){
   setMessage(error instanceof Error?error.message:"Não foi possível repor a identidade original.");
  }finally{setBusy(false);}
 }
 return <section className="visual-editor">
  <div className="visual-editor-head"><div><p className="visual-editor-kicker">CENTRO DE CONTROLO VISUAL</p><h2>Personalização total</h2><p>Altera cores e efeitos em tempo real. Ao guardar, a configuração fica sincronizada para os membros e dispositivos desta organização.</p></div><span className="visual-live"><i/> PRÉ-VISUALIZAÇÃO ACTIVA</span></div>
  <div className="visual-editor-preview" style={{background:theme["--ui-bg"],borderColor:theme["--ui-border"]}}>
   <div className="visual-preview-sidebar" style={{background:theme["--ui-sidebar"],color:theme["--ui-sidebar-text"]}}><b>Sellmore</b><span>Visão geral</span><span>CRM</span><span>Marketing</span></div>
   <div className="visual-preview-main"><div className="visual-preview-top" style={{background:theme["--ui-surface"],color:theme["--ui-text"]}}>Pré-visualização do workspace <i style={{background:theme["--ui-primary"]}}/></div><div className="visual-preview-cards"><div style={{background:theme["--ui-surface"],borderColor:theme["--ui-border"]}}><small style={{color:theme["--ui-muted"]}}>Indicador</small><b style={{color:theme["--ui-text"]}}>12.480</b></div><div style={{background:theme["--ui-surface"],borderColor:theme["--ui-border"]}}><small style={{color:theme["--ui-muted"]}}>Desempenho</small><b style={{color:theme["--ui-secondary"]}}>+24%</b></div></div><button style={{background:theme["--ui-primary"]}}>Acção principal</button></div>
  </div>
  <div className="visual-editor-section"><div><h3>Paleta de cores</h3><p>Controla individualmente cada camada visual da aplicação.</p></div><div className="visual-color-grid">{colorFields.map(([key,label])=><label className="visual-color-field" key={key}><span>{label}</span><div><input type="color" value={theme[key]||"#000000"} onChange={e=>change(key,e.target.value)}/><code>{theme[key]}</code></div></label>)}</div></div>
  <div className="visual-editor-section"><div><h3>Efeitos e movimento</h3><p>Regula profundidade, transparência, animações e ritmo de processamento.</p></div>
   <div className="visual-effect-grid">
    <label>Arredondamento <b>{theme["--ui-radius"]} px</b><input type="range" min="0" max="30" value={theme["--ui-radius"]} onChange={e=>change("--ui-radius",e.target.value)}/></label>
    <label>Intensidade das sombras <b>{theme["--ui-shadow"]}%</b><input type="range" min="0" max="100" value={theme["--ui-shadow"]} onChange={e=>change("--ui-shadow",e.target.value)}/></label>
    <label>Desfoque / vidro <b>{theme["--ui-blur"]} px</b><input type="range" min="0" max="30" value={theme["--ui-blur"]} onChange={e=>change("--ui-blur",e.target.value)}/></label>
    <label>Intensidade do movimento <b>{theme["--ui-motion"]}%</b><input type="range" min="0" max="100" value={theme["--ui-motion"]} onChange={e=>change("--ui-motion",e.target.value)}/></label>
    <label>Velocidade das animações <b>{Number(theme["--ui-speed"]).toFixed(1)}×</b><input type="range" min="0.5" max="2.5" step="0.1" value={theme["--ui-speed"]} onChange={e=>change("--ui-speed",e.target.value)}/></label>
   </div>
   <label className="visual-motion-toggle"><input type="checkbox" checked={theme.motionEnabled!=="false"} onChange={e=>change("motionEnabled",e.target.checked?"true":"false")}/> Activar efeitos e animações em todo o produto</label>
  </div>
  <div className="visual-editor-actions"><button onClick={save} className="visual-save" disabled={busy}>{busy?"A sincronizar…":saved?"Alterações sincronizadas":"Guardar personalização"}</button><button onClick={reset} className="visual-reset" disabled={busy}>Repor identidade original</button><small>{message||"As alterações aplicam-se imediatamente; guardar sincroniza a configuração com a organização."}</small></div>
 </section>;
}
