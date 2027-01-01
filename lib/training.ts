export type Course={id:string;title:string;summary:string;description:string;category:string;level:string;price:number;currency:string;cover_url:string;instructor_id:string|null;instructor_name:string;instructor_bio:string;payment_instructions:string;published:boolean};
export type Lesson={id:string;course_id:string;position:number;title:string;description:string;video_url:string;meeting_url:string;materials_url:string;live_at:string|null;is_preview:boolean};
export const price=(c:Pick<Course,"price"|"currency">)=>Number(c.price)===0?"Gratuito":new Intl.NumberFormat("pt-PT",{style:"currency",currency:c.currency,maximumFractionDigits:0}).format(Number(c.price));
export const when=(date:string)=>new Intl.DateTimeFormat("pt-PT",{dateStyle:"medium",timeStyle:"short",timeZone:"Africa/Luanda"}).format(new Date(date));
/* Só incorpora vídeos do YouTube e do Vimeo; o resto abre numa nova janela. */
export function embedUrl(url:string){
 const yt=url.match(/^https:\/\/(?:www\.)?(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/live\/)([\w-]{6,20})/);
 if(yt)return `https://www.youtube-nocookie.com/embed/${yt[1]}`;
 const vimeo=url.match(/^https:\/\/(?:www\.)?vimeo\.com\/(\d+)$/);
 return vimeo?`https://player.vimeo.com/video/${vimeo[1]}`:null;
}
