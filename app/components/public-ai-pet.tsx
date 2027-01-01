"use client";
import { FormEvent, useState } from "react";

const answers = [
  { keys:["crm","cliente","contacto","lead","venda"], text:"O CRM ajuda a organizar contactos, oportunidades, etapas comerciais e tarefas de seguimento. Os registos ficam associados ao espaço de trabalho da organização." },
  { keys:["marketing","campanha","redes","social"], text:"O módulo de Marketing permite planear conteúdos e acompanhar estados editoriais. A publicação automática nas redes sociais ainda não está activa nesta versão." },
  { keys:["projecto","tarefa","equipa"], text:"Em Projectos podes acompanhar entregáveis, responsáveis, estados e prazos. As tarefas também podem ser organizadas no fluxo comercial." },
  { keys:["relatorio","dados","indicador"], text:"Os relatórios apresentam indicadores calculados a partir dos dados registados no workspace. A qualidade dos indicadores depende da actualização dos registos." },
  { keys:["integra","google","whatsapp","facebook","api"], text:"Esta demonstração não confirma integrações externas activas. O acesso com Google é um método de autenticação; ligações a ferramentas de negócio precisam de implementação e configuração próprias." },
];
function answerFor(value:string) {
 const normalized=value.toLowerCase();
 return answers.find(item=>item.keys.some(key=>normalized.includes(key)))?.text
  || "Esta é uma demonstração visual do assistente Sellmore. Posso explicar os módulos, o fluxo de trabalho, os relatórios e o estado das integrações. Para suporte real, usa os canais disponibilizados pela tua organização.";
}
export default function PublicAiPet(){
 const [open,setOpen]=useState(false);
 const [input,setInput]=useState("");
 const [messages,setMessages]=useState([{from:"pet",text:"Olá! Esta é uma demonstração do assistente Sellmore. O que gostarias de conhecer?"}]);
 function send(event:FormEvent<HTMLFormElement>){event.preventDefault();const value=input.trim();if(!value)return;setMessages(current=>[...current,{from:"user",text:value},{from:"pet",text:answerFor(value)}]);setInput("");}
 return <div className="sm-ai-pet">
  {open ? <section className="sm-ai-window" aria-label="Demonstração de conversa Sellmore">
    <header><span className="sm-ai-avatar">S</span><div><b>Assistente Sellmore</b><small><i/> Demonstração interactiva</small></div><button type="button" onClick={()=>setOpen(false)} aria-label="Fechar conversa">×</button></header>
    <div className="sm-ai-messages" aria-live="polite">{messages.map((message,index)=><p key={index} className={message.from==="user"?"user":"pet"}>{message.text}</p>)}</div>
    <form onSubmit={send}><input value={input} onChange={event=>setInput(event.target.value)} placeholder="Pergunta sobre a plataforma…" aria-label="Escrever pergunta"/><button type="submit" aria-label="Enviar pergunta">→</button></form>
    <small className="sm-ai-disclaimer">Respostas pré-programadas para demonstração; não é um serviço de IA activo.</small>
  </section> : null}
  <button className="sm-ai-launcher" type="button" onClick={()=>setOpen(value=>!value)} aria-expanded={open}><span className="sm-ai-launcher-orbit">✦</span><span>{open?"Fechar":"Falar com o pet"}</span><b>⌁</b></button>
 </div>;
}
