"use client";
import { useEffect, useState } from "react";
type Choice = { analytics: boolean; advertising: boolean };
const defaults: Choice = { analytics: false, advertising: false };
export default function CookieConsent() {
 const [choice,setChoice] = useState<Choice>(defaults);
 const [open,setOpen] = useState(false);
 useEffect(()=>{ try { const raw=localStorage.getItem("sellmore-consent"); if(raw){const c=JSON.parse(raw);setChoice({analytics:c.analytics===true,advertising:c.advertising===true});} else setOpen(true); } catch {setOpen(true);} const show=()=>setOpen(true); window.addEventListener("sellmore-cookie-settings",show); return ()=>window.removeEventListener("sellmore-cookie-settings",show); },[]);
 function save(c:Choice){try{localStorage.setItem("sellmore-consent",JSON.stringify(c));}catch{} setChoice(c);setOpen(false);window.dispatchEvent(new CustomEvent("sellmore-consent-change",{detail:c}));}
 return <><button type="button" onClick={()=>setOpen(true)} style={{position:"fixed",bottom:12,left:12,zIndex:90,border:"1px solid #aaa",borderRadius:20,padding:"8px 14px",background:"white",color:"#222",cursor:"pointer"}}>Cookies</button><a href="/faq" style={{position:"fixed",bottom:12,right:12,zIndex:90,background:"white",color:"#222",border:"1px solid #aaa",borderRadius:20,padding:"8px 14px"}}>Perguntas frequentes</a>
 {open&&<section role="dialog" aria-label="Preferências de cookies" style={{position:"fixed",bottom:55,left:12,right:12,maxWidth:480,zIndex:1000,background:"white",color:"#202020",padding:22,borderRadius:18,boxShadow:"0 8px 32px #0004",border:"1px solid #ddd"}}>
 <h2 style={{marginTop:0}}>Preferências de cookies</h2><p>Os essenciais permitem iniciar sessão. A publicidade e a medição são opcionais e estão desactivadas por defeito.</p>
 <p>Essenciais — sempre activos</p>
 <p><label><input type="checkbox" checked={choice.analytics} onChange={e=>setChoice({...choice,analytics:e.target.checked})}/> Medição e rastreamento analítico</label></p>
 <p><label><input type="checkbox" checked={choice.advertising} onChange={e=>setChoice({...choice,advertising:e.target.checked})}/> Publicidade e medição publicitária</label></p>
 <div style={{display:"flex",flexWrap:"wrap",gap:8}}><button onClick={()=>save(defaults)}>Rejeitar opcionais</button><button onClick={()=>save(choice)}>Guardar escolhas</button><button onClick={()=>save({analytics:true,advertising:true})}>Aceitar todos</button></div>
 </section>}</>;
}
