"use client";
import {useEffect,useState} from "react";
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
export default function ThemeEditor(){
 const [theme,setTheme]=useState<Record<string,string>>(initial);
 const [saved,setSaved]=useState(false);
 useEffect(()=>{try{const raw=localStorage.getItem(VISUAL_THEME_KEY);if(raw){const next={...initial,...JSON.parse(raw)};setTheme(next);applyVisualTheme(next);}}catch{}},[]);
 function change(key:string,value:string){const next={...theme,[key]:value};setTheme(next);applyVisualTheme(next);setSaved(false);}
 function save(){localStorage.setItem(VISUAL_THEME_KEY,JSON.stringify(theme));setSaved(true);}
 function reset(){const next={...initial};setTheme(next);applyVisualTheme(next);localStorage.removeItem(VISUAL_THEME_KEY);setSaved(false);}
 return <section className="visual-editor">
  <div className="visual-editor-head"><div><p className="visual-editor-kicker">CENTRO DE CONTROLO VISUAL</p><h2>Personalização total</h2><p>Altera as cores e os efeitos em tempo real. As alterações aplicam-se às páginas públicas e às áreas internas neste navegador.</p></div><span className="visual-live"><i/> PRÉ-VISUALIZAÇÃO ACTIVA</span></div>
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
  <div className="visual-editor-actions"><button onClick={save} className="visual-save">{saved?"Alterações guardadas":"Guardar personalização"}</button><button onClick={reset} className="visual-reset">Repor identidade original</button><small>As alterações são aplicadas imediatamente; guardar mantém a configuração neste navegador.</small></div>
 </section>;
}
