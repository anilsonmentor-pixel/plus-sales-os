"use client";
import {useState} from "react";
import "./faq-pet.css";
const faq=[
["O que é o +VENDAS?","É um software de gestão que reúne clientes, vendas, projectos e operações."],
["Como entro na plataforma?","Selecciona Entrar e utiliza a tua conta."],
["Onde encontro os clientes?","No módulo CRM, podes consultar e organizar os contactos disponíveis na tua conta."],
["Como altero a aparência?","Abre as definições e procura as opções de personalização visual."],
["Como funcionam os planos?","Consulta a área de planos para verificar as condições disponíveis."],
["Como crio um projecto?","Abre o módulo de projectos e verifica as opções de criação disponíveis."]
];
export default function FaqPet(){
 const [open,setOpen]=useState(false);
 const [query,setQuery]=useState("");
 const [answer,setAnswer]=useState("");
 const norm=(s:string)=>s.toLowerCase().normalize("NFD").replace(/[\\u0300-\\u036f]/g,"");
 function ask(q:string){setQuery(q); const words=norm(q).split(/\\W+/).filter(w=>w.length>3); const ranked=faq.map(f=>({f,n:words.filter(w=>norm(f.join(" ")).includes(w)).length})).sort((a,b)=>b.n-a.n);setAnswer(ranked[0]?.n?ranked[0].f[1]:"Não encontrei uma resposta frequente para essa pergunta. Experimenta outra questão.");}
 return <aside className="faqpet" aria-label="Assistente de dúvidas">
 {open&&<section className="faqpet-panel"><header><strong>+VENDAS · Ajuda</strong><button onClick={()=>setOpen(false)} aria-label="Fechar">×</button></header><p>Olá! Consulta as dúvidas frequentes.</p><div className="faqpet-list">{faq.map(([q,a])=><button key={q} onClick={()=>{setQuery(q);setAnswer(a)}}>{q}</button>)}</div>{answer&&<p role="status" className="faqpet-answer">{answer}</p>}<form onSubmit={e=>{e.preventDefault();if(query.trim())ask(query)}}><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Escreve a tua dúvida" aria-label="A tua dúvida"/><button type="submit">Enviar</button></form><small>Respostas automáticas de ajuda.</small></section>}
 <button className="faqpet-launch" aria-label={open?"Fechar ajuda":"Abrir ajuda"} aria-expanded={open} onClick={()=>setOpen(!open)}>{open?"×":<svg width="28" height="28" viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M5 7a5 5 0 0 1 5-5h12a5 5 0 0 1 5 5v13a5 5 0 0 1-5 5h-9l-7 5v-6a5 5 0 0 1-1-4z" fill="currentColor"/><circle cx="11" cy="13" r="1.7" fill="#181818"/><circle cx="16" cy="13" r="1.7" fill="#181818"/><circle cx="21" cy="13" r="1.7" fill="#181818"/></svg>}</button></aside>
}
