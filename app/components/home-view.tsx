"use client";
import Link from "next/link";
import {Fragment} from "react";
import BrandMark from "./brand-mark";
import NavIcon,{type IconName} from "./nav-icon";
import ConnectHub from "./connect-hub";
import ModuleExplorer from "./module-explorer";
import PipelineGame from "./pipeline-game";
import Simulator from "./simulator";
import SiteProvider from "./site-provider";
import type {SiteContent} from "@/lib/site";
import {price,type Course} from "@/lib/training";

const chipIcons:IconName[]=["sales","marketing","tasks"];
function Head({kicker,title,highlight,text,id}:{kicker:string;title:string;highlight:string;text?:string;id?:string}){
 return <><p className="home-kicker">{kicker}</p><h2 id={id}>{title}<br/><span>{highlight}</span></h2>{text&&<p>{text}</p>}</>;
}

/* A mesma vista serve a página pública e a pré-visualização do editor. */
export default function HomeView({site,courses=[]}:{site:SiteContent;courses?:Course[]}){
 const {hero,hub,flow,pipeline,simulator,modules,management,training,nav,footer,brand}=site;
 const shown=(id:string)=>site.sections.some(s=>s.id===id&&s.visible);
 const blocks:Record<string,React.ReactNode>={
  hero:<section className="cinematic-hero">
   <div className="cinematic-copy"><p className="home-kicker">{hero.kicker}</p><h1>{hero.title}<br/><span>{hero.titleHighlight}</span></h1><p>{hero.text}</p><div className="product-home-cta"><Link className="home-primary" href={hero.primaryLink}>{hero.primaryLabel} <span>→</span></Link><a className="home-secondary" href={hero.secondaryLink}>{hero.secondaryLabel}</a></div></div>
   <div className="hero-collage">
    {hero.mainImage&&<figure className="shot shot-main"><img src={hero.mainImage} alt="" fetchPriority="high"/></figure>}
    {hero.sideImage&&<figure className="shot shot-side"><img src={hero.sideImage} alt=""/></figure>}
    {hero.chips.slice(0,3).map((chip,i)=><span key={i} className={`chip chip-${"abc"[i]}`}><NavIcon name={chipIcons[i]}/>{chip}</span>)}
   </div>
   <div className="cinematic-caption"><span>{hero.captionLeft}</span><span>{hero.captionRight}</span></div>
  </section>,
  stats:<section className="cinematic-stats" aria-label="Áreas de gestão">{site.stats.map((s,i)=><article key={i}><span>{String(i+1).padStart(2,"0")}</span><b>{s.title}</b><small>{s.text}</small></article>)}</section>,
  services:<section className="product-home-section cinematic-modules" id="gestao"><Head kicker={management.kicker} title={management.title} highlight={management.titleHighlight} text={management.text}/><div className="home-module-grid">{management.items.map((item,i)=><article key={item.title}><span>{String(i+1).padStart(2,"0")}</span><h3>{item.title}</h3><p>{item.text}</p></article>)}</div><p><Link className="home-primary section-cta" href={management.ctaLink}>{management.ctaLabel} <span>→</span></Link></p></section>,
  hub:<section className="product-home-section cinematic-intro" id="plataforma">
   <div className="split"><div><Head kicker={hub.kicker} title={hub.title} highlight={hub.titleHighlight} text={hub.text}/></div>{hub.image&&<figure className="shot tilt"><img src={hub.image} alt="" loading="lazy"/></figure>}</div>
   <ConnectHub/>
  </section>,
  pipeline:<section className="product-home-section"><Head kicker={pipeline.kicker} title={pipeline.title} highlight={pipeline.titleHighlight} text={pipeline.text}/><PipelineGame stages={pipeline.stages} won={pipeline.won}/></section>,
  flow:<section className="product-home-section cinematic-flow"><div className="split reverse">{flow.image&&<figure className="shot tilt"><img src={flow.image} alt="" loading="lazy"/></figure>}
   <div><Head kicker={flow.kicker} title={flow.title} highlight={flow.titleHighlight}/><ol className="steps">{flow.steps.map((s,i)=><li key={i}><b>{s.title}</b><span>{s.text}</span></li>)}</ol></div></div></section>,
  simulator:<section className="product-home-section"><Head kicker={simulator.kicker} title={simulator.title} highlight={simulator.titleHighlight} text={simulator.text}/><Simulator {...simulator}/></section>,
  modules:<section className="product-home-section cinematic-modules" id="modulos"><Head kicker={modules.kicker} title={modules.title} highlight={modules.titleHighlight}/><ModuleExplorer items={modules.items}/></section>,
  training:<section className="product-home-section" id="formacao"><Head kicker={training.kicker} title={training.title} highlight={training.titleHighlight} text={training.text}/>
   {courses.length?<div className="course-grid">{courses.map(c=><Link key={c.id} className="course-card" href={`/formacao/${c.id}`}>{c.cover_url&&<img src={c.cover_url} alt="" loading="lazy"/>}<div><small>{c.category} · {c.level}</small><h3>{c.title}</h3><p>{c.summary}</p><b>{price(c)}</b></div></Link>)}</div>:<p className="course-empty">{training.empty}</p>}
   <p><Link className="home-primary section-cta" href="/formacao">{training.button} <span>→</span></Link></p></section>,
 };
 return <SiteProvider value={site}><main className="product-home cinematic-home">
  <nav className="product-home-nav cinematic-nav"><Link className="product-home-brand" href="/">{brand.logoImage?<img className="brand-mark" src={brand.logoImage} alt=""/>:<BrandMark/>}<span>{brand.name}<small>{brand.tagline}</small></span></Link>
   <div className="product-home-nav-actions">{shown("hub")&&<a href="#plataforma">{nav.platform}</a>}{shown("services")&&<a href="#gestao">{nav.services}</a>}{shown("modules")&&<a href="#modulos">{nav.modules}</a>}{shown("training")&&<a href="#formacao">{nav.training}</a>}<Link className="home-login" href="/login">{nav.login} ↗</Link></div></nav>
  {site.sections.filter(s=>s.visible).map(s=><Fragment key={s.id}>{blocks[s.id]}</Fragment>)}
  <footer className="product-home-footer cinematic-footer"><b>{footer.title}</b><span>{footer.text}</span><Link href="/login">{footer.link} ↗</Link></footer>
 </main></SiteProvider>;
}
