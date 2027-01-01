import {mergeSite} from "@/lib/site";
import SiteEditor from "./editor";
import {AdminNav,Denied,requireAdmin} from "./guard";

export default async function AdminPage(){
 const {supabase,allowed,ready}=await requireAdmin();
 if(!allowed)return <Denied ready={ready}/>;
 const [{data},{data:history}]=await Promise.all([
  supabase.from("site_settings").select("content").eq("id","main").maybeSingle(),
  supabase.from("site_settings_history").select("id,saved_at,content").order("id",{ascending:false}).limit(10),
 ]);
 return <main className="admin"><AdminNav current="site"/><SiteEditor initial={mergeSite(data?.content)} history={history??[]}/></main>;
}
