"use client";
import {useState} from "react";
import NavIcon,{type IconName} from "./nav-icon";
import {useSite} from "./site-provider";

const places:{icon:IconName;x:number;y:number}[]=[{icon:"crm",x:90,y:80},{icon:"sales",x:510,y:80},{icon:"marketing",x:70,y:300},{icon:"projects",x:530,y:300},{icon:"payments",x:300,y:372}];

/** Ilustração interactiva: cada módulo ligado ao centro pode ser explorado. */
export default function ConnectHub({nodes,hint}:{nodes?:{title:string;text:string}[];hint?:string}){
 const site=useSite();
 const items=(nodes??site.hub.nodes).slice(0,places.length);
 const [active,setActive]=useState<number|null>(null);
 return <div className="hub-wrap">
  <svg className="connect-hub" viewBox="0 0 600 430" aria-label={items.map(n=>n.title).join(", ")+": ligados numa única plataforma"}>
   <circle className="hub-ring" cx="300" cy="200" r="112"/><circle className="hub-ring outer" cx="300" cy="200" r="164"/>
   {items.map((node,i)=>{const p=places[i],path=`M300 200 Q${(300+p.x)/2} ${p.y} ${p.x} ${p.y}`;
    return <g key={i} className={active===i?"is-active":""}><path className="hub-link" d={path}/><path className="hub-flow" d={path} pathLength="100" style={{animationDelay:`${i*-.7}s`}}/></g>;})}
   <g className="hub-core"><circle cx="300" cy="200" r="58"/><text x="300" y="196">{site.brand.name}</text><text x="300" y="216" className="hub-sub">UM SÓ LUGAR</text></g>
   {items.map((node,i)=>{const p=places[i];return <g key={i} transform={`translate(${p.x} ${p.y})`}>
    <g className={`hub-node ${active===i?"is-active":""}`} style={{animationDelay:`${i*-1.1}s`}} role="button" tabIndex={0} aria-pressed={active===i} aria-label={node.title}
     onClick={()=>setActive(i)} onMouseEnter={()=>setActive(i)} onKeyDown={e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();setActive(i);}}}>
     <rect x="-34" y="-34" width="68" height="68" rx="20"/><g transform="translate(-13 -13) scale(1.45)"><NavIcon name={p.icon}/></g><text y="54">{node.title}</text>
    </g></g>;})}
  </svg>
  {hint!==""&&<p className="hub-info" aria-live="polite">{active===null?(hint??site.hub.hint):<><b>{items[active]?.title}.</b> {items[active]?.text}</>}</p>}
 </div>;
}
