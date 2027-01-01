import React from "react";
type Props={className?:string;title?:string};
export default function BrandMark({className="brand-mark",title="Sellmore"}:Props){
 return <svg className={className} viewBox="0 0 64 64" role="img" aria-label={title} xmlns="http://www.w3.org/2000/svg">
  <path d="M28 5.5A26.5 26.5 0 0 0 5.5 32 26.5 26.5 0 0 0 32 58.5 26.5 26.5 0 0 0 58.5 32" fill="none" stroke="currentColor" strokeWidth="5.2" strokeLinecap="round"/>
  <path d="M16.5 23.5 31 42.5 45 23.5" fill="none" stroke="currentColor" strokeWidth="5.6" strokeLinecap="round" strokeLinejoin="round"/>
  <path d="M43 32h15m-6-6 6 6-6 6" fill="none" stroke="currentColor" strokeWidth="4.2" strokeLinecap="round" strokeLinejoin="round"/>
  <path d="M54 13v9m-4.5-4.5h9" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round"/>
 </svg>;
}
