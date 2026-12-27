"use client";
import {useEffect} from "react";
import {usePathname} from "next/navigation";
const KEY="plus-vendas-site-preferences";
type Prefs={accent?:string;font?:string;motion?:boolean;heroImage?:string;teamImage?:string;analyticsImage?:string};
function apply(){
 try{
  const p:Prefs=JSON.parse(localStorage.getItem(KEY)||"{}");
  const root=document.documentElement;
  if(p.accent){root.style.setProperty("--brand-accent",p.accent);root.style.setProperty("--brand-accent-hover",p.accent);root.style.setProperty("--brand-accent-soft",p.accent);}
  if(p.font){const fonts:Record<string,string>={inter:'Inter,"Avenir Next",sans-serif',rounded:'"Nunito Sans","Avenir Next",sans-serif',classic:'Georgia,serif',system:'system-ui,sans-serif'};root.style.setProperty("--brand-font",fonts[p.font]||fonts.inter);}
  root.classList.toggle("no-site-motion",p.motion===false);
  const images:[string,string|undefined][]=[["hero",p.heroImage],["team",p.teamImage],["analytics",p.analyticsImage]];
  for(const [key,url] of images){if(url){document.querySelectorAll<HTMLImageElement>(`img[data-site-image="${key}"]`).forEach(img=>{if(img.src!==url)img.src=url;});}}
 }catch{}
}
export default function SitePreferencesRuntime(){
 const pathname=usePathname();
 useEffect(()=>{apply();},[pathname]);
 useEffect(()=>{const handler=()=>apply();window.addEventListener("plus-vendas-preferences",handler);return()=>window.removeEventListener("plus-vendas-preferences",handler);},[]);
 return null;
}
