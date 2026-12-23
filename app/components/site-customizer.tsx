"use client";
import {useEffect,useState} from "react";
const KEY="plus-vendas-site-preferences";
type Prefs={accent:string;font:string;motion:boolean;heroImage:string;teamImage:string;analyticsImage:string};
const defaults:Prefs={accent:"#b94d12",font:"inter",motion:true,heroImage:"",teamImage:"",analyticsImage:""};
export default function SiteCustomizer(){
 const [p,setP]=useState<Prefs>(defaults),[saved,setSaved]=useState(false);
 useEffect(()=>{try{const raw=localStorage.getItem(KEY);if(raw)setP({...defaults,...JSON.parse(raw)});}catch{}},[]);
 function update<K extends keyof Prefs>(key:K,value:Prefs[K]){setP(old=>({...old,[key]:value}));setSaved(false);}
 function save(){localStorage.setItem(KEY,JSON.stringify(p));window.dispatchEvent(new Event("plus-vendas-preferences"));setSaved(true);}
 function reset(){localStorage.removeItem(KEY);setP(defaults);window.dispatchEvent(new Event("plus-vendas-preferences"));setSaved(false);}
 return <div className="site-customizer">
  <div className="customizer-grid">
   <label>Cor de destaque<input type="color" value={p.accent} onChange={e=>update("accent",e.target.value)}/></label>
   <label>Tipografia<select value={p.font} onChange={e=>update("font",e.target.value)}><option value="inter">Inter — moderna</option><option value="rounded">Nunito — arredondada</option><option value="classic">Georgia — clássica</option><option value="system">Sistema — neutra</option></select></label>
   <label>Imagem principal (URL)<input value={p.heroImage} onChange={e=>update("heroImage",e.target.value)} placeholder="https://..."/></label>
   <label>Imagem da equipa (URL)<input value={p.teamImage} onChange={e=>update("teamImage",e.target.value)} placeholder="https://..."/></label>
   <label>Imagem de análise (URL)<input value={p.analyticsImage} onChange={e=>update("analyticsImage",e.target.value)} placeholder="https://..."/></label>
   <label>Efeitos e animações<select value={p.motion?"on":"off"} onChange={e=>update("motion",e.target.value==="on")}><option value="on">Activados</option><option value="off">Desactivados</option></select></label>
  </div>
  <div className="customizer-preview" aria-label="Pré-visualização das cores"/>
  <p className="customizer-help">Estas preferências são guardadas neste navegador e aplicadas às páginas que suportam o tema. As imagens aceitam URLs públicas HTTPS. Não alteram o conteúdo partilhado com outros utilizadores.</p>
  <div className="customizer-actions"><button type="button" onClick={save}>Aplicar e guardar preferências</button><button type="button" className="secondary" onClick={reset}>Repor padrão</button>{saved&&<span role="status">Preferências aplicadas.</span>}</div>
 </div>
}
