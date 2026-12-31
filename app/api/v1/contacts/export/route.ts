import {NextResponse} from "next/server";
import {requireApiWorkspace,recordApiRequest} from "@/lib/api/auth";
function csv(value:unknown){
 const text=String(value??"");
 // Prevent spreadsheet formula execution when exported data is opened in Excel/Sheets.
 const safe=/^[\\s\\u0000-\\u001f]*[=+@-]/.test(text) ? "'"+text : text;
 return '"'+safe.replace(/"/g,'""')+'"';
}
export async function GET(request:Request){
 const startedAt=Date.now(),context=await requireApiWorkspace(request);
 if(!context.ok)return context.response;
 const {data:rows,error}=await context.supabase.from("contacts").select("first_name,last_name,email,phone,company,source,status,notes,created_at").eq("organization_id",context.organizationId).order("created_at",{ascending:false}).limit(10000);
 if(error){await recordApiRequest(context,request,500,startedAt);return NextResponse.json({error:"EXPORT_FAILED"},{status:500});}
 await recordApiRequest(context,request,200,startedAt);
 const headers=["first_name","last_name","email","phone","company","source","status","notes","created_at"];
 const lines=[headers.join(","),...(rows??[]).map(row=>headers.map(key=>csv((row as Record<string,unknown>)[key])).join(","))];
 return new NextResponse("\uFEFF"+lines.join("\r\n"),{headers:{"Content-Type":"text/csv; charset=utf-8","Content-Disposition":'attachment; filename="sellmore-contacts.csv"',"Cache-Control":"private, no-store"}});
}
