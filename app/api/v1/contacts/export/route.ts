import {NextResponse} from "next/server";
import {createClient} from "@/lib/supabase/server";
function csv(value:unknown){const text=String(value??"");return '"'+text.replace(/"/g,'""')+'"';}
export async function GET(){
 const supabase=await createClient();const {data:{user},error:authError}=await supabase.auth.getUser();
 if(authError||!user)return NextResponse.json({error:"UNAUTHENTICATED"},{status:401});
 const {data:member,error}=await supabase.from("organization_members").select("organization_id").eq("user_id",user.id).limit(1).maybeSingle();
 if(error||!member)return NextResponse.json({error:"WORKSPACE_REQUIRED"},{status:403});
 const {data:rows,error:queryError}=await supabase.from("contacts").select("first_name,last_name,email,phone,company,source,status,notes,created_at").eq("organization_id",member.organization_id).order("created_at",{ascending:false}).limit(10000);
 if(queryError)return NextResponse.json({error:"EXPORT_FAILED"},{status:500});
 const headers=["first_name","last_name","email","phone","company","source","status","notes","created_at"];
 const lines=[headers.join(","),...(rows??[]).map(row=>headers.map(key=>csv((row as Record<string,unknown>)[key])).join(","))];
 return new NextResponse("\uFEFF"+lines.join("\r\n"),{headers:{"Content-Type":"text/csv; charset=utf-8","Content-Disposition":'attachment; filename="sellmore-contacts.csv"',"Cache-Control":"private, no-store"}});
}
