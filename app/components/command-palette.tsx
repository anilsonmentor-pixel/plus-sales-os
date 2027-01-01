"use client";
import {useEffect,useRef,useState} from "react";
import {useRouter} from "next/navigation";
import NavIcon,{type IconName} from "./nav-icon";

type Item=readonly [href:string,icon:IconName,label:string];
const plain=(text:string)=>text.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();

/** Pesquisa rápida de páginas: Ctrl+K (ou ⌘K), setas e Enter. */
export default function CommandPalette({items}:{items:readonly Item[]}){
 const router=useRouter();
 const dialog=useRef<HTMLDialogElement>(null);
 const [query,setQuery]=useState(""),[index,setIndex]=useState(0);
 const results=items.filter(([, ,label])=>plain(label).includes(plain(query.trim())));

 function open(){if(!dialog.current||dialog.current.open)return;setQuery("");setIndex(0);dialog.current.showModal();}
 function go(href:string){dialog.current?.close();router.push(href);}

 useEffect(()=>{
  const onKey=(event:KeyboardEvent)=>{
   if((event.ctrlKey||event.metaKey)&&event.key.toLowerCase()==="k"){
    event.preventDefault();
    if(dialog.current?.open)dialog.current.close();else open();
   }
  };
  window.addEventListener("keydown",onKey);
  return()=>window.removeEventListener("keydown",onKey);
 },[]);

 return <>
  <button type="button" className="palette-trigger" onClick={open} title="Pesquisar (Ctrl+K)">
   <NavIcon name="search"/><span className="nav-text">Pesquisar…</span><kbd className="nav-text">Ctrl K</kbd>
  </button>
  <dialog ref={dialog} className="palette" aria-label="Ir para uma página" onClick={e=>{if(e.target===dialog.current)dialog.current?.close();}}>
   <div className="palette-box">
    <label className="palette-input"><NavIcon name="search"/>
     <input autoFocus value={query} placeholder="Para onde queres ir?" aria-label="Pesquisar páginas" role="combobox" aria-expanded="true" aria-controls="palette-list" aria-activedescendant={results[index]?`palette-${index}`:undefined}
      onChange={e=>{setQuery(e.target.value);setIndex(0);}}
      onKeyDown={e=>{
       if(e.key==="ArrowDown"){e.preventDefault();setIndex(i=>Math.min(i+1,results.length-1));}
       if(e.key==="ArrowUp"){e.preventDefault();setIndex(i=>Math.max(i-1,0));}
       if(e.key==="Enter"&&results[index]){e.preventDefault();go(results[index][0]);}
      }}/>
     <kbd>Esc</kbd>
    </label>
    <ul id="palette-list" role="listbox">{results.map(([href,icon,label],i)=>
     <li key={href} id={`palette-${i}`} role="option" aria-selected={i===index} onMouseEnter={()=>setIndex(i)} onClick={()=>go(href)}><NavIcon name={icon}/>{label}<span aria-hidden="true">↵</span></li>
    )}</ul>
    {!results.length&&<p className="palette-empty">Nenhuma página encontrada.</p>}
   </div>
  </dialog>
 </>;
}
