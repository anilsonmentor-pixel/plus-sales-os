"use client";
import {useEffect} from "react";
import {usePathname} from "next/navigation";

const REVEAL=".course-card,.game,.simulator,.split>*,.connect-hub,.steps li,.cinematic-stats article,.cinematic-intro>*,.cinematic-modules>*,.metric,.panel,.settings-card,.crm-panel,.crm-stats article";
const SPOTLIGHT=".home-module-grid article,.cinematic-stats article,.metric,.panel,.settings-card,.crm-panel,.crm-stats article";

const motionAllowed=()=>!window.matchMedia("(prefers-reduced-motion: reduce)").matches&&!document.documentElement.classList.contains("no-site-motion");

/* Anima o número dentro do próprio nó de texto, para o React continuar a controlá-lo. */
function countUp(element:Element){
 const node=element.firstChild;
 if(!node||node.nodeType!==Node.TEXT_NODE||element.childNodes.length!==1)return;
 const final=node.nodeValue??"";
 if(!/^\d{1,6}$/.test(final))return;
 const target=Number(final),start=performance.now();
 let written=final;
 const step=(now:number)=>{
  if(node.nodeValue!==written)return; // os dados mudaram entretanto
  const progress=Math.min((now-start)/900,1);
  written=progress===1?final:String(Math.round(target*(1-Math.pow(1-progress,3))));
  node.nodeValue=written;
  if(progress<1)requestAnimationFrame(step);
 };
 requestAnimationFrame(step);
}

/** Revelação ao deslizar, luz que segue o cursor, contadores e barra de progresso. */
export default function Effects(){
 const pathname=usePathname();
 useEffect(()=>{
  const root=document.documentElement;
  let frame=0;
  const onScroll=()=>{
   const max=root.scrollHeight-window.innerHeight;
   root.style.setProperty("--scroll",String(max>0?window.scrollY/max:0));
   root.classList.toggle("is-scrolled",window.scrollY>24);
  };
  const onPointer=(event:PointerEvent)=>{
   if(event.pointerType!=="mouse"||frame)return;
   const target=event.target as Element;
   frame=requestAnimationFrame(()=>{
    frame=0;
    const card=target.closest<HTMLElement>(SPOTLIGHT);
    if(card){
     const box=card.getBoundingClientRect();
     card.style.setProperty("--mx",`${event.clientX-box.left}px`);
     card.style.setProperty("--my",`${event.clientY-box.top}px`);
    }
    const hero=target.closest<HTMLElement>(".cinematic-hero");
    if(hero&&motionAllowed()){
     const box=hero.getBoundingClientRect();
     hero.style.setProperty("--px",String((event.clientX-box.left)/box.width-.5));
     hero.style.setProperty("--py",String((event.clientY-box.top)/box.height-.5));
    }
   });
  };

  const animate=motionAllowed()&&"IntersectionObserver" in window;
  const observer=animate?new IntersectionObserver(entries=>entries.forEach(entry=>{
   if(!entry.isIntersecting)return;
   const element=entry.target as HTMLElement;
   observer!.unobserve(element);
   element.dataset.reveal="in";
   element.querySelectorAll(".metric>strong,.crm-stats strong").forEach(countUp);
   if(element.matches(".crm-stats article"))element.querySelectorAll("strong").forEach(countUp);
   // Retira o atributo no fim, para não interferir com os efeitos de hover.
   window.setTimeout(()=>{delete element.dataset.reveal;element.dataset.revealed="";},1200);
  }),{threshold:.12}):null;
  const scan=()=>{
   if(!observer)return;
   document.querySelectorAll<HTMLElement>(REVEAL).forEach(element=>{
    if(element.dataset.reveal!==undefined||element.dataset.revealed!==undefined)return;
    const index=Array.from(element.parentElement?.children??[]).indexOf(element);
    element.style.setProperty("--delay",`${Math.min(index,5)*80}ms`);
    element.dataset.reveal="wait";
    observer.observe(element);
   });
  };
  const start=requestAnimationFrame(scan);
  const mutations=new MutationObserver(scan);
  mutations.observe(document.body,{childList:true,subtree:true});

  onScroll();
  window.addEventListener("scroll",onScroll,{passive:true});
  window.addEventListener("pointermove",onPointer,{passive:true});
  return()=>{
   cancelAnimationFrame(start);cancelAnimationFrame(frame);
   observer?.disconnect();mutations.disconnect();
   document.querySelectorAll<HTMLElement>("[data-reveal]").forEach(element=>delete element.dataset.reveal);
   window.removeEventListener("scroll",onScroll);
   window.removeEventListener("pointermove",onPointer);
  };
 },[pathname]);
 return <div className="scroll-progress" aria-hidden="true"/>;
}
