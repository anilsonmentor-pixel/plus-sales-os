import {getSite} from "@/lib/site-server";
import {Denied,requireAdmin} from "../guard";
import Preview from "./preview";

export default async function PreviewPage(){
 const {allowed,ready}=await requireAdmin();
 return allowed?<Preview initial={await getSite()}/>:<Denied ready={ready}/>;
}
