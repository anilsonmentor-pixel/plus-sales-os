"use client";
import {useEffect,useState} from "react";
const labels={pt:["Idioma","Notificações","Activar notificações","Notificações activadas","Notificações bloqueadas nas definições do navegador.","Notificações indisponíveis neste navegador."],en:["Language","Notifications","Enable notifications","Notifications enabled","Notifications blocked in browser settings.","Notifications unavailable in this browser."],fr:["Langue","Notifications","Activer les notifications","Notifications activées","Notifications bloquées dans le navigateur.","Notifications indisponibles."]};
type Lang=keyof typeof labels;
export default function SiteControls(){
 const [lang,setLang]=useState<Lang>("pt"); const [status,setStatus]=useState("");
 useEffect(()=>{try{const l=localStorage.getItem("sellmore-language");if(l&&l in labels)setLang(l as Lang);}catch{}},[]);
 useEffect(()=>{document.documentElement.lang=lang;},[lang]);
 function change(l:Lang){setLang(l);try{localStorage.setItem("sellmore-language",l);}catch{} window.dispatchEvent(new CustomEvent("sellmore-language-change",{detail:l}));}
 async function notify(){const t=labels[lang];if(!("Notification" in window)||!window.isSecureContext){setStatus(t[5]);return;}try{const p=await Notification.requestPermission();setStatus(p==="granted"?t[3]:t[4]);}catch{setStatus(t[5]);}}
 const t=labels[lang];
 return <details style={{position:"fixed",top:12,right:12,zIndex:95,background:"white",color:"#222",border:"1px solid #ddd",borderRadius:16,padding:"8px 12px",boxShadow:"0 2px 10px #0001"}}><summary style={{cursor:"pointer"}}>{t[0]} / {t[1]}</summary><div style={{display:"grid",gap:10,paddingTop:10}}><label>{t[0]} <select value={lang} onChange={e=>change(e.target.value as Lang)}><option value="pt">Português</option><option value="en">English</option><option value="fr">Français</option></select></label><button type="button" onClick={notify}>{t[2]}</button><span role="status">{status}</span></div></details>;
}