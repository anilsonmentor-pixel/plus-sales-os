import {redirect} from "next/navigation";
import HomeView from "@/app/components/home-view";
import {createClient} from "@/lib/supabase/server";
import {getSite} from "@/lib/site-server";
import type {Course} from "@/lib/training";

export default async function HomePage(){
 const supabase=await createClient();const {data:{user}}=await supabase.auth.getUser();if(user)redirect("/auth/route");
 const [site,{data:courses}]=await Promise.all([getSite(),supabase.from("courses").select("*").eq("published",true).order("created_at",{ascending:false}).limit(3)]);
 return <HomeView site={site} courses={(courses??[]) as Course[]}/>;
}
