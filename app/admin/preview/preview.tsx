"use client";
import {useEffect,useState} from "react";
import HomeView from "@/app/components/home-view";
import {mergeSite,themeCss,type SiteContent} from "@/lib/site";

export default function Preview({initial}:{initial:SiteContent}){
 const [site,setSite]=useState(initial);
 useEffect(()=>{
  const receive=(e:MessageEvent)=>{if(e.origin===window.location.origin&&e.data?.type==="site-draft")setSite(mergeSite(e.data.content));};
  window.addEventListener("message",receive);
  window.parent.postMessage({type:"preview-ready"},window.location.origin);
  return()=>window.removeEventListener("message",receive);
 },[]);
 return <div onClickCapture={e=>{if((e.target as Element).closest("a[href^='/']")){e.preventDefault();e.stopPropagation();}}}><style>{themeCss(site)}</style><HomeView site={site}/></div>;
}
