"use client";
import {useRef,useState,type KeyboardEvent} from "react";
import NavIcon,{type IconName} from "./nav-icon";

const modules:{icon:IconName;title:string;text:string;steps:[string,number][]}[]=[
 {icon:"crm",title:"CRM & Vendas",text:"Clientes, oportunidades e propostas.",steps:[["Novo",92],["Qualificado",68],["Proposta",46],["Ganho",28]]},
 {icon:"marketing",title:"Marketing",text:"Campanhas e conteúdos num só lugar.",steps:[["Ideia",84],["Produção",62],["Agendado",48],["Publicado",72]]},
 {icon:"projects",title:"Projectos",text:"Equipas, tarefas e entregas.",steps:[["Planeamento",100],["Execução",64],["Revisão",38],["Entrega",16]]},
 {icon:"reports",title:"Análise",text:"Indicadores para decisões melhores.",steps:[["Leads",74],["Propostas",52],["Negócios",40],["Receita",88]]},
];

export default function ModuleExplorer({items}:{items:{title:string;text:string}[]}){
 const [active,setActive]=useState(0);
 const tabs=useRef<(HTMLButtonElement|null)[]>([]);
 const list=items.slice(0,modules.length).map((item,i)=>({...modules[i],title:item.title,text:item.text}));
 const current=list[active]??list[0];
 function onKey(event:KeyboardEvent){
  const move={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[event.key];
  if(!move)return;
  event.preventDefault();
  const next=(active+move+list.length)%list.length;
  setActive(next);tabs.current[next]?.focus();
 }
 if(!current)return null;
 return <div className="explorer">
  <div className="explorer-tabs" role="tablist" aria-label="Módulos" onKeyDown={onKey}>{list.map((item,i)=>
   <button key={i} ref={el=>{tabs.current[i]=el;}} type="button" role="tab" id={`module-tab-${i}`} aria-selected={i===active} aria-controls="module-panel" tabIndex={i===active?0:-1} onClick={()=>setActive(i)}>
    <NavIcon name={item.icon}/><span><b>{item.title}</b><small>{item.text}</small></span>
   </button>)}
  </div>
  <div className="explorer-panel" role="tabpanel" id="module-panel" aria-labelledby={`module-tab-${active}`} key={active}>
   <div className="explorer-head"><span><NavIcon name={current.icon}/>{current.title}</span><em>Exemplo ilustrativo</em></div>
   <ul>{current.steps.map(([label,width],i)=><li key={label} style={{animationDelay:`${i*90}ms`}}><span>{label}</span><i><i style={{width:`${width}%`,animationDelay:`${150+i*90}ms`}}/></i></li>)}</ul>
  </div>
 </div>;
}
