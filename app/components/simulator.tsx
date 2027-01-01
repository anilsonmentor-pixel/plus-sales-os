"use client";
import {useState} from "react";
type Props={leads:string;rate:string;ticket:string;result:string};
const nf=new Intl.NumberFormat("pt-PT");
export default function Simulator({leads,rate,ticket,result}:Props){
 const [v,setV]=useState({leads:80,rate:12,ticket:75000});
 const sales=Math.round(v.leads*v.rate/100),total=sales*v.ticket;
 const slider=(key:keyof typeof v,label:string,min:number,max:number,step:number)=>
  <label>{label}<output>{nf.format(v[key])}</output><input type="range" min={min} max={max} step={step} value={v[key]} onChange={e=>setV({...v,[key]:Number(e.target.value)})}/></label>;
 return <div className="simulator">
  <div className="sim-controls">{slider("leads",leads,10,500,10)}{slider("rate",rate,1,60,1)}{slider("ticket",ticket,5000,1000000,5000)}</div>
  <div className="sim-result" aria-live="polite"><small>{result}</small><strong>{nf.format(total)} Kz</strong>
   <div className="sim-funnel">{[v.leads,Math.round((v.leads+sales)/2),sales].map((n,i)=><i key={i} style={{width:`${Math.max(8,n/v.leads*100)}%`}}>{i===1?"":nf.format(n)}</i>)}</div>
  </div>
 </div>;
}
