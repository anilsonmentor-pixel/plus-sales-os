"use client";
import {useState} from "react";
const deals=[{name:"Loja online",value:450000,stage:0},{name:"Campanha de redes",value:180000,stage:0},{name:"Identidade visual",value:320000,stage:1}];
const kz=(n:number)=>`${new Intl.NumberFormat("pt-PT").format(n)} Kz`;

/** Mini-funil para o visitante experimentar: arrastar ou tocar. Os negócios são fictícios. */
export default function PipelineGame({stages,won}:{stages:string[];won:string}){
 const [cards,setCards]=useState(deals);
 const [party,setParty]=useState(0);
 const last=stages.length-1;
 function move(index:number,stage:number){
  if(cards[index]?.stage===stage)return;
  setCards(cards.map((c,i)=>i===index?{...c,stage}:c));
  if(stage===last)setParty(p=>p+1);
 }
 return <div className="game">
  <div className="game-board" style={{gridTemplateColumns:`repeat(${stages.length},minmax(0,1fr))`}}>{stages.map((stage,s)=>
   <div key={s} className={`game-column ${s===last?"is-won":""}`} onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();const i=Number(e.dataTransfer.getData("text/plain")||-1);if(i>=0)move(i,s);}}>
    <div className="game-head"><b>{stage}</b><small>{kz(cards.filter(c=>c.stage===s).reduce((t,c)=>t+c.value,0))}</small></div>
    {cards.map((c,i)=>c.stage===s&&<button type="button" key={c.name} className="game-card" draggable onDragStart={e=>e.dataTransfer.setData("text/plain",String(i))} onClick={()=>move(i,s===last?0:s+1)} aria-label={`${c.name}, ${stage}. Mover para ${stages[s===last?0:s+1]}`}><b>{c.name}</b><span>{kz(c.value)}</span></button>)}
   </div>)}
  </div>
  <div className="game-foot"><span className="game-note">Dados fictícios de demonstração</span><button type="button" onClick={()=>{setCards(deals);setParty(0);}}>Recomeçar</button></div>
  {party>0&&<div className="confetti" key={party} aria-live="polite"><b>{won}</b>{Array.from({length:18},(_,i)=><i key={i} style={{left:`${(i*53)%100}%`,animationDelay:`${(i%6)*.08}s`}}/>)}</div>}
 </div>;
}
