"use client";
import {useEffect} from "react";

const KEY="plus-vendas-visual-theme-v1";
const DEFAULTS:Record<string,string>={
 "--ui-bg":"#0b1020","--ui-surface":"#151d31","--ui-surface-2":"#1b2942",
 "--ui-text":"#f7f8fc","--ui-muted":"#aab5c8","--ui-border":"#31415d",
 "--ui-primary":"#438cff","--ui-secondary":"#8067ff","--ui-accent":"#ff795f",
 "--ui-success":"#48c99a","--ui-warning":"#f0b44d","--ui-danger":"#ff647c",
 "--ui-sidebar":"#0b1428","--ui-sidebar-text":"#dce6f5",
 "--ui-gradient-a":"#438cff","--ui-gradient-b":"#8067ff",
 "--ui-radius":"16","--ui-shadow":"55","--ui-blur":"16","--ui-motion":"75","--ui-speed":"1"
};
function applyTheme(theme:Record<string,string>){
 const root=document.documentElement;
 Object.entries({...DEFAULTS,...theme}).forEach(([key,value])=>root.style.setProperty(key,value));
 root.classList.toggle("no-site-motion",theme.motionEnabled==="false");
 root.dataset.themeMotion=theme.motionEnabled==="false"?"off":"on";
}
export default function ThemeRuntime(){
 useEffect(()=>{
  try{const raw=localStorage.getItem(KEY);if(raw){const parsed=JSON.parse(raw);if(parsed&&typeof parsed==="object")applyTheme(parsed);}}
  catch{localStorage.removeItem(KEY);}
  const onStorage=(event:StorageEvent)=>{if(event.key===KEY&&event.newValue){try{applyTheme(JSON.parse(event.newValue));}catch{}}};
  window.addEventListener("storage",onStorage);
  return()=>window.removeEventListener("storage",onStorage);
 },[]);
 return null;
}
export {KEY as VISUAL_THEME_KEY,DEFAULTS as VISUAL_THEME_DEFAULTS,applyTheme as applyVisualTheme};
