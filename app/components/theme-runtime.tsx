"use client";
import {useEffect} from "react";

const KEY="plus-vendas-visual-theme-v1";
const DEFAULTS:Record<string,string>={
 "--ui-bg":"#090909","--ui-surface":"#161616","--ui-surface-2":"#242424",
 "--ui-text":"#ffffff","--ui-muted":"#b7b7b7","--ui-border":"#383838",
 "--ui-primary":"#c65a1c","--ui-secondary":"#e07832","--ui-accent":"#f29a60",
 "--ui-success":"#48c99a","--ui-warning":"#f0b44d","--ui-danger":"#ff647c",
 "--ui-sidebar":"#101010","--ui-sidebar-text":"#eeeeee",
 "--ui-gradient-a":"#c65a1c","--ui-gradient-b":"#e07832",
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
