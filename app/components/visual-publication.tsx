"use client";
import {useEffect} from "react";
export default function VisualPublication({data}:{data:any}){
 useEffect(()=>{
  if(!data)return;
  const style=document.createElement("style");
  const rules=Array.isArray(data.rules)?data.rules:[];
  style.textContent=rules.map((r:any)=>{if(typeof r.selector!=="string"||!(/^[a-zA-Z0-9 .#_>:+,\\-\\[\\]=\"']+$/).test(r.selector))return "";return r.selector+"{"+Object.entries(r).filter(([k,v])=>k!=="selector"&&typeof v==="string"&&v&&!/[{};<>]/.test(v)).map(([k,v])=>k.replace(/[A-Z]/g,m=>"-"+m.toLowerCase())+":"+v+" !important").join(";")+"}";}).join("\\n");
  document.head.appendChild(style);
  const added:Element[]=[];const hidden:HTMLElement[]=[];
  for(const m of Array.isArray(data.media)?data.media:[]){
   const safeUrl=typeof m.url==="string"&&(m.url.startsWith("data:image/png;base64,")||m.url.startsWith("data:image/jpeg;base64,")||m.url.startsWith("data:image/webp;base64,")||m.url.startsWith("data:image/gif;base64,")||m.url.startsWith("data:video/mp4;base64,")||m.url.startsWith("data:video/webm;base64,"));
   if(!m.selector||!safeUrl)continue;
   try{document.querySelectorAll(m.selector).forEach(el=>{
    if(!(el instanceof HTMLElement))return;
    const media=document.createElement(m.type==="video"?"video":"img");
    media.setAttribute("src",m.url);media.style.cssText="max-width:100%;width:100%;height:100%;object-fit:cover;border-radius:inherit;";
    if(media instanceof HTMLVideoElement){media.controls=true;media.playsInline=true;}
    else media.setAttribute("alt","Ilustração Sellmore");
    el.insertAdjacentElement("afterend",media);hidden.push(el);el.style.setProperty("display","none","important");added.push(media);
   });}catch{}
  }
  return()=>{style.remove();added.forEach(e=>e.remove());hidden.forEach(e=>e.style.removeProperty("display"));};
 },[data]);
 return null;
}