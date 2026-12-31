"use client";

import {useEffect,useState} from "react";

const STORAGE_KEY="sellmore-ui-sounds";

export default function InteractionSounds(){
 const [enabled,setEnabled]=useState(true);
 useEffect(()=>{
  try{setEnabled(localStorage.getItem(STORAGE_KEY)!=="off");}catch{}
 },[]);
 useEffect(()=>{
  const play=()=>{
   if(!enabled)return;
   try{
    const AudioContextClass=window.AudioContext;
    if(!AudioContextClass)return;
    const context=new AudioContextClass();
    const oscillator=context.createOscillator();
    const gain=context.createGain();
    oscillator.type="sine";
    oscillator.frequency.setValueAtTime(620,context.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(880,context.currentTime+0.045);
    gain.gain.setValueAtTime(0.0001,context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.035,context.currentTime+0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001,context.currentTime+0.09);
    oscillator.connect(gain);gain.connect(context.destination);
    oscillator.start();oscillator.stop(context.currentTime+0.095);
    oscillator.onended=()=>{void context.close();};
   }catch{}
  };
  const onClick=(event:MouseEvent)=>{
   const target=event.target;
   if(!(target instanceof Element))return;
   if(target.closest("[data-sound-toggle], [data-sound='off'], button:disabled, [aria-disabled='true']"))return;
   if(target.closest("button, a, [role='button'], input[type='submit']"))play();
  };
  document.addEventListener("click",onClick,true);
  return()=>document.removeEventListener("click",onClick,true);
 },[enabled]);
 function toggle(){
  setEnabled(value=>{
   const next=!value;
   try{localStorage.setItem(STORAGE_KEY,next?"on":"off");}catch{}
   return next;
  });
 }
 return <button type="button" className="sellmore-sound-toggle" data-sound-toggle aria-label={enabled?"Desativar sons de interação":"Ativar sons de interação"} aria-pressed={enabled} onClick={toggle}>
  <span aria-hidden="true">{enabled?"♫":"♪"}</span><span>{enabled?"Som ligado":"Som desligado"}</span>
 </button>;
}
