"use client";
import {useEffect} from "react";

const KEY="plus-vendas-visual-theme-v1";
const DEFAULTS:Record<string,string>={
 "--ui-bg":"#ffffff","--ui-surface":"#ffffff","--ui-surface-2":"#fff7f0",
 "--ui-text":"#202124","--ui-muted":"#70757d","--ui-border":"#ece7e1",
 "--ui-primary":"#f47b20","--ui-secondary":"#ff9b45","--ui-accent":"#e86a12",
 "--ui-success":"#48c99a","--ui-warning":"#f0b44d","--ui-danger":"#ff647c",
 "--ui-sidebar":"#ffffff","--ui-sidebar-text":"#252525",
 "--ui-gradient-a":"#f47b20","--ui-gradient-b":"#ffad62",
 "--ui-radius":"16","--ui-shadow":"55","--ui-blur":"16","--ui-motion":"75","--ui-speed":"1"
};
function applyTheme(theme:Record<string,string>){
 const root=document.documentElement;
 Object.entries({...DEFAULTS,...theme}).forEach(([key,value])=>root.style.setProperty(key,value));
 root.classList.toggle("no-site-motion",theme.motionEnabled==="false");
 root.dataset.themeMotion=theme.motionEnabled==="false"?"off":"on";
}
export default function ThemeRuntime({initialTheme}:{initialTheme?:Record<string,string>|null}){
 useEffect(()=>{
  if(initialTheme&&typeof initialTheme==="object"){
   applyTheme(initialTheme);
   try{localStorage.setItem(KEY,JSON.stringify(initialTheme));}catch{}
  }else{
   try{const raw=localStorage.getItem(KEY);if(raw){const parsed=JSON.parse(raw);if(parsed&&typeof parsed==="object")applyTheme(parsed);}}
   catch{localStorage.removeItem(KEY);}
  }
  const onStorage=(event:StorageEvent)=>{
   if(event.key!==KEY)return;
   try{
    if(event.newValue){const parsed=JSON.parse(event.newValue);if(parsed&&typeof parsed==="object")applyTheme(parsed);}
    else applyTheme({});
   }catch{}
  };
  window.addEventListener("storage",onStorage);
  return()=>window.removeEventListener("storage",onStorage);
 },[initialTheme]);
 return null;
}
export {KEY as VISUAL_THEME_KEY,DEFAULTS as VISUAL_THEME_DEFAULTS,applyTheme as applyVisualTheme};
