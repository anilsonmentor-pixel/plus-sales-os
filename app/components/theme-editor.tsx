"use client";
import {useEffect,useState} from "react";
import {useRouter} from "next/navigation";
import {defaultSite} from "@/lib/site";
import {useSite} from "./site-provider";
import {publishSite} from "@/app/admin/actions";
import {visualThemeToCss,applyVisualThemeValues} from "./theme-runtime";

const colorFields=[
 ["--ui-primary","Cor principal"],["--ui-secondary","Cor secundária"],["--ui-accent","Cor de destaque"],
 ["--ui-bg","Fundo geral"],["--ui-surface","Cartões e painéis"],["--ui-surface-2","Superfície secundária"],
 ["--ui-text","Texto principal"],["--ui-muted","Texto secundário"],["--ui-border","Linhas e contornos"],
 ["--ui-sidebar","Fundo do menu"],["--ui-sidebar-text","Texto do menu"],
 ["--ui-gradient-a","Gradiente — início"],["--ui-gradient-b","Gradiente — fim"],
 ["--ui-success","Estado de sucesso"],["--ui-warning","Estado de atenção"],["--ui-danger","Estado de erro"]
] as const;
export default function ThemeEditor(){
 const site=useSite();
 const router=useRouter();
 const [theme,setTheme]=useState<Record<string,string>>(()=>visualThemeToCss(site.theme));
 const [saved,setSaved]=useState(false);
 const [busy,setBusy]=useState(false);
 const [status,setStatus]=useState("");
 useEffect(()=>{setTheme(visualThemeToCss(site.theme));},[site.theme]);
 function change(key:string,value:string){const next={...theme,[key]:value};setTheme(next);applyVisualThemeValues(next);setSaved(false);setStatus("");}
 async function save(){
  setBusy(true);setStatus("");
  const nextTheme={...site.theme,
   primary:theme["--ui-primary"],secondary:theme["--ui-secondary"],accent:theme["--ui-accent"],
   background:theme["--ui-bg"],surface:theme["--ui-surface"],surface2:theme["--ui-surface-2"],
   text:theme["--ui-text"],muted:theme["--ui-muted"],border:theme["--ui-border"],
   sidebar:theme["--ui-sidebar"],sidebarText:theme["--ui-sidebar-text"],
   gradientA:theme["--ui-gradient-a"],gradientB:theme["--ui-gradient-b"],
   success:theme["--ui-success"],warning:theme["--ui-warning"],danger:theme["--ui-danger"],
   radius:Number(theme["--ui-radius"]),shadow:Number(theme["--ui-shadow"]),blur:Number(theme["--ui-blur"]),
   motion:Number(theme["--ui-motion"]),speed:Number(theme["--ui-speed"]),motionEnabled:theme.motionEnabled!=="false"
  };
  const result=await publishSite({...site,theme:nextTheme});
  setStatus(result.message);setBusy(false);
  if(result.ok){setSaved(true);router.refresh();}
 }
 function reset(){
  const next=visualThemeToCss(defaultSite.theme);
  setTheme(next);applyVisualThemeValues(next);setSaved(false);
  setStatus("Identidade original carregada na pré-visualização. Publica para aplicar a todos.");
 }
 return <section className="visual-editor">
  <div className="visual-editor-head"><div><p className="visual-editor-kicker">CENTRO DE CONTROLO VISUAL</p><h2>Personalização total</h2><p>Altera as cores e os efeitos em tempo real. Ao publicar, a identidade visual é guardada centralmente e aplicada a todos os utilizadores.</p></div><span className="visual-live"><i/> PRÉ-VISUALIZAÇÃO ACTIVA</span></div>
  <div className="visual-editor-preview" style={{background:theme["--ui-bg"],borderColor:theme["--ui-border"]}}>
   <div className="visual-preview-sidebar" style={{background:theme["--ui-sidebar"],color:theme["--ui-sidebar-text"]}}><b>+VENDAS</b><span>Visão geral</span><span>CRM</span><span>Marketing</span></div>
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
  <div className="visual-editor-actions"><button onClick={save} className="visual-save" disabled={busy}>{busy?"A publicar…":saved?"Alterações publicadas":"Publicar alterações para todos"}</button><button onClick={reset} className="visual-reset" disabled={busy}>Repor identidade original</button><small role="status">{status||"A pré-visualização é local; só a publicação guarda a nova identidade para toda a plataforma."}</small></div>
 </section>;
}
