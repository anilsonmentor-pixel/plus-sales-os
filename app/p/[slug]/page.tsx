import { notFound } from "next/navigation";
import { published } from "@/lib/site-content";
import { PublicPage } from "@/app/components/public-site";
export default async function CustomPage({params}:{params:Promise<{slug:string}>}){
 const {slug}=await params;if(!/^[a-z0-9-]{1,60}$/.test(slug))notFound();
 const d=await published("pagina-"+slug);if(!d.title)notFound();
 const sections=String(d.items||"").split("\n").filter(Boolean).map(line=>{const [title,body,image]=line.split("|").map(s=>s.trim());return {title,body,image:image?.startsWith("https://")?image:undefined};});
 return <PublicPage eyebrow={d.eyebrow||"Sellmore"} title={d.title} intro={d.description||""} sections={sections}/>;
}
