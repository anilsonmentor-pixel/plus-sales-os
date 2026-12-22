"use client";
import { useState } from "react";
import Link from "next/link";
import "../servicos.css";
import "./proposta.css";
const offers = [
["Diagnóstico digital",15000],["Conteúdo para redes",40000],["Organização comercial",50000],["Página de apresentação",0]
] as const;
export default function Proposal(){
const [client,setClient]=useState(""),[contact,setContact]=useState(""),[service,setService]=useState(0),[price,setPrice]=useState("15000"),[scope,setScope]=useState(""),[deadline,setDeadline]=useState(""),[ready,setReady]=useState(false);
const valid=client.trim() && scope.trim() && deadline.trim() && price.trim() && Number.isFinite(Number(price)) && Number(price)>0;
return <main className="sales-services"><header className="ss-nav"><Link href="/servicos" className="ss-logo"><span>+</span>SALES</Link><Link href="/servicos">← Serviços</Link></header>
<section className="ss-content"><p className="ss-kicker">COMERCIAL / PROPOSTA</p><h2>Preparar proposta</h2>
<p>Preenche os dados para gerar uma proposta imprimível. Os dados não são guardados no servidor.</p>
{!ready ? <form className="ss-form" onSubmit={e=>{e.preventDefault();if(valid)setReady(true)}}>
<label>Cliente ou empresa<input required value={client} onChange={e=>setClient(e.target.value)}/></label>
<label>Contacto (opcional)<input value={contact} onChange={e=>setContact(e.target.value)}/></label>
<label>Serviço<select value={service} onChange={e=>{const i=Number(e.target.value);setService(i);setPrice(offers[i][1]?String(offers[i][1]):"")}}>{offers.map((o,i)=><option key={o[0]} value={i}>{o[0]}</option>)}</select></label>
<label>Valor acordado (Kz)<input required type="number" min="1" value={price} onChange={e=>setPrice(e.target.value)}/></label>
<label>Âmbito e entregáveis<textarea required value={scope} onChange={e=>setScope(e.target.value)}/></label>
<label>Prazo de entrega<input required value={deadline} onChange={e=>setDeadline(e.target.value)}/></label>
<button className="ss-button" disabled={!valid}>Gerar proposta</button></form> :
<article className="ss-proposal"><p className="ss-kicker">+SALES · PROPOSTA COMERCIAL</p><h3>{offers[service][0]}</h3><p><b>Cliente:</b> {client}</p>{contact && <p><b>Contacto:</b> {contact}</p>}<p><b>Âmbito:</b></p><p style={{whiteSpace:"pre-wrap"}}>{scope}</p><p><b>Prazo:</b> {deadline}</p><p><b>Investimento:</b> {Number(price).toLocaleString("pt-PT")} Kz</p><p>Proposta sujeita a aceitação e confirmação das condições de pagamento.</p><div className="ss-actions"><button className="ss-button" onClick={()=>window.print()}>Imprimir / guardar PDF</button><button className="ss-button" onClick={()=>setReady(false)}>Editar</button></div></article>}
</section></main>;
}