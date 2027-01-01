"use client";
import {useEffect} from "react";
import type {SiteContent} from "@/lib/site";

type VisualTheme=SiteContent["theme"];
export function visualThemeToCss(theme:VisualTheme):Record<string,string>{
 return {
  "--ui-primary":theme.primary,"--ui-secondary":theme.secondary,"--ui-accent":theme.accent,
  "--ui-bg":theme.background,"--ui-surface":theme.surface,"--ui-surface-2":theme.surface2,
  "--ui-text":theme.text,"--ui-muted":theme.muted,"--ui-border":theme.border,
  "--ui-sidebar":theme.sidebar,"--ui-sidebar-text":theme.sidebarText,
  "--ui-gradient-a":theme.gradientA,"--ui-gradient-b":theme.gradientB,
  "--ui-success":theme.success,"--ui-warning":theme.warning,"--ui-danger":theme.danger,
  "--ui-radius":String(theme.radius),"--ui-shadow":String(theme.shadow),"--ui-blur":String(theme.blur),
  "--ui-motion":String(theme.motion),"--ui-speed":String(theme.speed),
  motionEnabled:theme.motionEnabled?"true":"false"
 };
}
export function applyVisualThemeValues(values:Record<string,string>){
 const root=document.documentElement;
 Object.entries(values).forEach(([key,value])=>{if(key!=="motionEnabled")root.style.setProperty(key,value);});
 const enabled=values.motionEnabled!=="false";
 root.classList.toggle("no-site-motion",!enabled);
 root.dataset.themeMotion=enabled?"on":"off";
}
export function applyVisualTheme(theme:VisualTheme){applyVisualThemeValues(visualThemeToCss(theme));}
export default function ThemeRuntime({theme}:{theme:VisualTheme}){
 useEffect(()=>{applyVisualTheme(theme);},[theme]);
 return null;
}
