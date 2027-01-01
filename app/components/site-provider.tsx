"use client";
import {createContext,useContext} from "react";
import {defaultSite,type SiteContent} from "@/lib/site";
const SiteContext=createContext<SiteContent>(defaultSite);
export const useSite=()=>useContext(SiteContext);
export default function SiteProvider({value,children}:{value:SiteContent;children:React.ReactNode}){return <SiteContext.Provider value={value}>{children}</SiteContext.Provider>;}
