"use client";
import {useEffect,useRef,useState} from "react";
import {usePathname} from "next/navigation";
import BrandMark from "./brand-mark";
export default function PageTransition(){
 const pathname=usePathname();
 const [active,setActive]=useState(false);
 const previous=useRef(pathname);
 const timer=useRef<ReturnType<typeof setTimeout>|null>(null);
 useEffect(()=>{
  const onClick=(event:MouseEvent)=>{
   if(event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
   const target=event.target as HTMLElement|null;
   const anchor=target?.closest("a[href]") as HTMLAnchorElement|null;
   if(!anchor||anchor.target==="_blank"||anchor.hasAttribute("download"))return;
   const url=new URL(anchor.href,window.location.href);
   if(url.origin!==window.location.origin||url.pathname===window.location.pathname&&url.search===window.location.search)return;
   setActive(true);
   if(timer.current)clearTimeout(timer.current);
   timer.current=setTimeout(()=>setActive(false),6500);
  };
  document.addEventListener("click",onClick,true);
  return ()=>document.removeEventListener("click",onClick,true);
 },[]);
 useEffect(()=>{
  if(previous.current!==pathname){
   previous.current=pathname;
   if(timer.current)clearTimeout(timer.current);
   timer.current=setTimeout(()=>setActive(false),520);
  }
 },[pathname]);
 useEffect(()=>()=>{if(timer.current)clearTimeout(timer.current)},[]);
 return <div className={`page-processing ${active?"is-active":""}`} aria-hidden={!active} aria-live="polite">
  <div className="page-processing-card"><span className="processing-mark"><BrandMark/></span><b>+VENDAS</b><span className="processing-caption">A preparar o teu espaço</span><span className="processing-track"><i/></span></div>
 </div>;
}
