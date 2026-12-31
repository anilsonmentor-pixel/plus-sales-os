"use server";

import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

async function workspace() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { data: member, error } = await supabase.from("organization_members")
    .select("organization_id,role").eq("user_id", user.id).limit(1).maybeSingle();
  if (error || !member) redirect("/onboarding");
  return { supabase, user, org: member.organization_id as string, role: member.role as string };
}
async function adminOnly() {
  const ctx = await workspace();
  if (!["owner", "admin"].includes(ctx.role)) redirect("/workspace/developer?error=permission");
  return ctx;
}
function textValue(data: FormData, key: string, max = 5000) {
  return String(data.get(key) ?? "").trim().slice(0, max);
}
function validUrl(value: string) {
  try { const url = new URL(value); return ["https:", "http:"].includes(url.protocol); } catch { return false; }
}
async function uploadWorkspaceFile(supabase: Awaited<ReturnType<typeof createClient>>, org: string, folder: string, entry: FormDataEntryValue | null) {
  if (!(entry instanceof File) || entry.size === 0) return null;
  const allowed = ["image/jpeg","image/png","image/webp","image/gif","video/mp4","video/webm","application/pdf","application/msword","application/vnd.openxmlformats-officedocument.wordprocessingml.document","text/plain"];
  if (!allowed.includes(entry.type) || entry.size > 15 * 1024 * 1024) return { error: "invalid" as const };
  const safeName = entry.name.replace(/[^a-zA-Z0-9._-]/g, "_").slice(-100) || "file";
  const path = `${org}/${folder}/${randomBytes(12).toString("hex")}-${safeName}`;
  const { error } = await supabase.storage.from("sellmore-workspace").upload(path, entry, { contentType: entry.type, upsert: false });
  if (error) return { error: "upload" as const };
  return { path, name: entry.name, type: entry.type, size: entry.size };
}
function refresh(...paths: string[]) { paths.forEach(path => revalidatePath(path)); }

export async function createCompany(data: FormData) {
  const name = textValue(data, "name", 160);
  if (name.length < 2) redirect("/workspace/companies?error=validation");
  const { supabase, user, org } = await workspace();
  const { error } = await supabase.from("companies").insert({
    organization_id: org, name, website: textValue(data,"website",240) || null,
    industry: textValue(data,"industry",100) || null, email: textValue(data,"email",254) || null,
    phone: textValue(data,"phone",40) || null, address: textValue(data,"address",240) || null,
    notes: textValue(data,"notes",1500) || null, created_by: user.id
  });
  if (error) redirect("/workspace/companies?error=save");
  refresh("/workspace/companies","/crm"); redirect("/workspace/companies?saved=1");
}

export async function addContactActivity(data: FormData) {
  const contactId=textValue(data,"contact_id",64), subject=textValue(data,"subject",180), body=textValue(data,"body",4000);
  const type=textValue(data,"activity_type",30);
  if (!contactId || !subject || !["note","call","email","meeting","message"].includes(type)) redirect("/crm?error=activity");
  const {supabase,user,org}=await workspace();
  const {error}=await supabase.from("contact_activities").insert({organization_id:org,contact_id:contactId,activity_type:type,subject,body:body||null,created_by:user.id});
  if(error) redirect("/crm?error=activity");
  refresh("/crm",`/crm/contacts/${contactId}`); redirect(`/crm/contacts/${contactId}?saved=activity`);
}

export async function createCrmTag(data: FormData) {
  const name=textValue(data,"name",40), color=textValue(data,"color",7)||"#64748b";
  if(!name || !/^#[0-9a-fA-F]{6}$/.test(color)) redirect("/workspace/segments?error=validation");
  const {supabase,user,org}=await workspace();
  const {error}=await supabase.from("crm_tags").insert({organization_id:org,name,color,created_by:user.id});
  if(error) redirect("/workspace/segments?error=save");
  refresh("/workspace/segments"); redirect("/workspace/segments?saved=tag");
}
export async function assignContactTag(data: FormData) {
  const contactId=textValue(data,"contact_id",64), tagId=textValue(data,"tag_id",64);
  const {supabase,org}=await workspace();
  const {error}=await supabase.from("contact_tags").upsert({organization_id:org,contact_id:contactId,tag_id:tagId},{onConflict:"contact_id,tag_id"});
  if(error) redirect("/workspace/segments?error=assign");
  refresh("/workspace/segments",`/crm/contacts/${contactId}`); redirect("/workspace/segments?saved=assignment");
}

export async function createFeedPost(data: FormData) {
  const body=textValue(data,"body",5000), attachment=textValue(data,"attachment_url",1000);
  const projectId=textValue(data,"project_id",64)||null, taskId=textValue(data,"task_id",64)||null;
  const mentioned=textValue(data,"mentioned_user_id",64);
  if(!body || (attachment && !validUrl(attachment))) redirect("/workspace/collaboration?error=validation");
  const {supabase,user,org}=await workspace();
  const uploaded=await uploadWorkspaceFile(supabase,org,"feed",data.get("attachment_file"));
  if(uploaded && "error" in uploaded) redirect("/workspace/collaboration?error=attachment");
  const attachmentPaths=uploaded?[{storage_path:uploaded.path,name:uploaded.name,type:uploaded.type,size:uploaded.size}]:attachment?[{url:attachment,name:"Anexo"}]:[];
  const {data:post,error}=await supabase.from("feed_posts").insert({organization_id:org,body,attachment_paths:attachmentPaths,project_id:projectId,task_id:taskId,created_by:user.id}).select("id").single();
  if(error || !post) redirect("/workspace/collaboration?error=save");
  if(mentioned && mentioned!==user.id) {
    await supabase.from("feed_mentions").insert({organization_id:org,post_id:post.id,mentioned_user_id:mentioned});
    await supabase.from("workspace_notifications").insert({organization_id:org,user_id:mentioned,notification_type:"mention",title:"Foste mencionado numa publicação",body:body.slice(0,180),href:"/workspace/collaboration"});
  }
  refresh("/workspace/collaboration"); redirect("/workspace/collaboration?saved=post");
}
export async function createFeedComment(data: FormData) {
  const postId=textValue(data,"post_id",64), body=textValue(data,"body",2000);
  if(!postId||!body) redirect("/workspace/collaboration?error=comment");
  const {supabase,user,org}=await workspace();
  const {error}=await supabase.from("feed_comments").insert({organization_id:org,post_id:postId,body,created_by:user.id});
  if(error) redirect("/workspace/collaboration?error=comment");
  refresh("/workspace/collaboration"); redirect("/workspace/collaboration?saved=comment");
}
export async function reactToFeedPost(data: FormData) {
  const postId=textValue(data,"post_id",64), reaction=textValue(data,"reaction",20)||"like";
  if(!postId||!["like","celebrate","support","insightful"].includes(reaction)) redirect("/workspace/collaboration");
  const {supabase,user,org}=await workspace();
  const {data:existing}=await supabase.from("feed_reactions").select("post_id").eq("post_id",postId).eq("user_id",user.id).maybeSingle();
  const result=existing
    ? await supabase.from("feed_reactions").delete().eq("post_id",postId).eq("user_id",user.id).eq("organization_id",org)
    : await supabase.from("feed_reactions").insert({organization_id:org,post_id:postId,user_id:user.id,reaction});
  if(result.error) redirect("/workspace/collaboration?error=reaction");
  refresh("/workspace/collaboration");
}

export async function createConversation(data: FormData) {
  const subject=textValue(data,"subject",180), contactId=textValue(data,"contact_id",64)||null;
  const channel=textValue(data,"channel",20), priority=textValue(data,"priority",20);
  if(!subject || !["internal","email","whatsapp","instagram","messenger","facebook","other"].includes(channel) || !["low","normal","high","urgent"].includes(priority)) redirect("/workspace/inbox?error=validation");
  const {supabase,user,org}=await workspace();
  const {data:row,error}=await supabase.from("conversations").insert({organization_id:org,subject,contact_id:contactId,channel,priority,assigned_to:user.id,created_by:user.id}).select("id").single();
  if(error||!row) redirect("/workspace/inbox?error=save");
  refresh("/workspace/inbox"); redirect(`/workspace/inbox?conversation=${row.id}`);
}
export async function sendConversationMessage(data: FormData) {
  const conversationId=textValue(data,"conversation_id",64), body=textValue(data,"body",10000), attachment=textValue(data,"attachment_url",1000);
  if(!conversationId||!body||(attachment&&!validUrl(attachment))) redirect("/workspace/inbox?error=message");
  const {supabase,user,org}=await workspace();
  const {error}=await supabase.from("conversation_messages").insert({organization_id:org,conversation_id:conversationId,body,sender_type:"member",sender_id:user.id,attachment_paths:attachment?[{url:attachment,name:"Anexo"}]:[]});
  if(error) redirect("/workspace/inbox?error=message");
  await supabase.from("conversations").update({last_message_at:new Date().toISOString()}).eq("id",conversationId).eq("organization_id",org);
  refresh("/workspace/inbox"); redirect(`/workspace/inbox?conversation=${conversationId}`);
}
export async function updateConversation(data: FormData) {
  const id=textValue(data,"id",64), status=textValue(data,"status",20), priority=textValue(data,"priority",20), assigned=textValue(data,"assigned_to",64)||null;
  if(!id||!["open","pending","resolved","closed"].includes(status)||!["low","normal","high","urgent"].includes(priority)) redirect("/workspace/inbox?error=validation");
  const {supabase,org}=await workspace();
  const {error}=await supabase.from("conversations").update({status,priority,assigned_to:assigned}).eq("id",id).eq("organization_id",org);
  if(error) redirect("/workspace/inbox?error=save");
  refresh("/workspace/inbox"); redirect(`/workspace/inbox?conversation=${id}`);
}


export async function markWorkspaceNotificationRead(data:FormData) {
  const id=textValue(data,"id",64);
  if(!id) redirect("/workspace/collaboration?error=notification");
  const {supabase,user,org}=await workspace();
  const {error}=await supabase.from("workspace_notifications").update({read_at:new Date().toISOString()}).eq("id",id).eq("organization_id",org).eq("user_id",user.id);
  if(error) redirect("/workspace/collaboration?error=notification");
  refresh("/workspace/collaboration"); redirect("/workspace/collaboration?saved=notification");
}

export async function assignConversationTag(data:FormData) {
  const conversationId=textValue(data,"conversation_id",64), tagId=textValue(data,"tag_id",64);
  if(!conversationId||!tagId) redirect("/workspace/inbox?error=tag");
  const {supabase,user,org}=await workspace();
  const [{data:conversation},{data:tag}]=await Promise.all([
    supabase.from("conversations").select("id").eq("id",conversationId).eq("organization_id",org).maybeSingle(),
    supabase.from("crm_tags").select("id").eq("id",tagId).eq("organization_id",org).maybeSingle()
  ]);
  if(!conversation||!tag) redirect("/workspace/inbox?error=tag");
  const {error}=await supabase.from("conversation_tags").upsert({organization_id:org,conversation_id:conversationId,tag_id:tagId,created_by:user.id},{onConflict:"conversation_id,tag_id"});
  if(error) redirect("/workspace/inbox?error=tag");
  refresh("/workspace/inbox"); redirect(`/workspace/inbox?conversation=${conversationId}`);
}
export async function removeConversationTag(data:FormData) {
  const conversationId=textValue(data,"conversation_id",64), tagId=textValue(data,"tag_id",64);
  const {supabase,org}=await workspace();
  const {error}=await supabase.from("conversation_tags").delete().eq("organization_id",org).eq("conversation_id",conversationId).eq("tag_id",tagId);
  if(error) redirect("/workspace/inbox?error=tag");
  refresh("/workspace/inbox"); redirect(`/workspace/inbox?conversation=${conversationId}`);
}
export async function createApprovalRequest(data:FormData) {
  const title=textValue(data,"title",180), description=textValue(data,"description",2000);
  const entityType=textValue(data,"entity_type",30), entityId=textValue(data,"entity_id",64)||null, assignedTo=textValue(data,"assigned_to",64)||null;
  if(title.length<2||!["deal","marketing_post","task","project","other"].includes(entityType)|| (entityId&&!/^[0-9a-f-]{36}$/i.test(entityId))) redirect("/workspace/automation?error=approval");
  const {supabase,user,org}=await workspace();
  if(assignedTo){const {data:member}=await supabase.from("organization_members").select("user_id").eq("organization_id",org).eq("user_id",assignedTo).maybeSingle();if(!member) redirect("/workspace/automation?error=approval");}
  const {error}=await supabase.from("approval_requests").insert({organization_id:org,title,description:description||null,entity_type:entityType,entity_id:entityId,requested_by:user.id,assigned_to:assignedTo});
  if(error) redirect("/workspace/automation?error=approval");
  refresh("/workspace/automation"); redirect("/workspace/automation?saved=approval");
}
export async function decideApprovalRequest(data:FormData) {
  const id=textValue(data,"id",64), decision=textValue(data,"decision",20), note=textValue(data,"decision_note",500);
  if(!id||!["approved","rejected"].includes(decision)) redirect("/workspace/automation?error=approval");
  const {supabase,user,org}=await adminOnly();
  const {error}=await supabase.from("approval_requests").update({status:decision,decision_note:note||null,decided_by:user.id,decided_at:new Date().toISOString(),updated_at:new Date().toISOString()}).eq("id",id).eq("organization_id",org).eq("status","pending");
  if(error) redirect("/workspace/automation?error=approval");
  refresh("/workspace/automation"); redirect("/workspace/automation?saved=decision");
}

export async function createMarketingAsset(data: FormData) {
  const fileName=textValue(data,"file_name",180), url=textValue(data,"asset_url",1000), type=textValue(data,"media_type",20)||"image";
  if(!fileName||(url&&!validUrl(url))||!["image","video","document","other"].includes(type)) redirect("/workspace/library?error=validation");
  const {supabase,user,org}=await workspace();
  const uploaded=await uploadWorkspaceFile(supabase,org,"library",data.get("asset_file"));
  if(uploaded && "error" in uploaded) redirect("/workspace/library?error=attachment");
  if(!url&&!uploaded) redirect("/workspace/library?error=validation");
  const {error}=await supabase.from("marketing_assets").insert({organization_id:org,file_name:fileName,asset_url:uploaded?null:url,storage_path:uploaded?.path??null,media_type:type,campaign:textValue(data,"campaign",120)||null,notes:textValue(data,"notes",1000)||null,created_by:user.id});
  if(error) redirect("/workspace/library?error=save");
  refresh("/workspace/library"); redirect("/workspace/library?saved=asset");
}
export async function addMarketingMetrics(data: FormData) {
  const postId=textValue(data,"post_id",64), metricDate=textValue(data,"metric_date",10)||new Date().toISOString().slice(0,10);
  const fields=["reach","impressions","clicks","reactions","comments","shares"] as const;
  const values=Object.fromEntries(fields.map(k=>[k,Math.max(0,Math.floor(Number(data.get(k)||0)))]));
  if(!postId||Object.values(values).some(v=>!Number.isFinite(v))) redirect("/workspace/analytics?error=validation");
  const {supabase,user,org}=await workspace();
  const {error}=await supabase.from("marketing_post_metrics").upsert({organization_id:org,post_id:postId,metric_date:metricDate,...values,source:"manual",created_by:user.id},{onConflict:"post_id,metric_date"});
  if(error) redirect("/workspace/analytics?error=save");
  refresh("/workspace/analytics","/reports"); redirect("/workspace/analytics?saved=metrics");
}
export async function updateMarketingComment(data: FormData) {
  const id=textValue(data,"id",64), status=textValue(data,"status",20);
  if(!id||!["unanswered","answered","hidden","archived"].includes(status)) redirect("/workspace/analytics");
  const {supabase,org}=await workspace();
  const {error}=await supabase.from("marketing_comments").update({status}).eq("id",id).eq("organization_id",org);
  if(error) redirect("/workspace/analytics?error=comment");
  refresh("/workspace/analytics");
}

export async function createAutomationRule(data: FormData) {
  const name=textValue(data,"name",120), trigger=textValue(data,"trigger_event",40), action=textValue(data,"action_type",40);
  const allowedTriggers=["contact_created","deal_stage_changed","conversation_created"];
  const allowedActions=["create_task","notify_members","add_tag","assign_member"];
  if(name.length<2||!allowedTriggers.includes(trigger)||!allowedActions.includes(action)) redirect("/workspace/automation?error=validation");
  const {supabase,user,org}=await workspace();
  const config={value:textValue(data,"action_value",180)};
  const {error}=await supabase.from("automation_rules").insert({organization_id:org,name,description:textValue(data,"description",500)||null,trigger_event:trigger,action_type:action,action_config:config,is_enabled:false,created_by:user.id});
  if(error) redirect("/workspace/automation?error=save");
  refresh("/workspace/automation"); redirect("/workspace/automation?saved=rule");
}
export async function toggleAutomationRule(data: FormData) {
  const id=textValue(data,"id",64), enabled=textValue(data,"enabled",5)==="true";
  const {supabase,org}=await workspace();
  const {error}=await supabase.from("automation_rules").update({is_enabled:enabled}).eq("id",id).eq("organization_id",org);
  if(error) redirect("/workspace/automation?error=save");
  refresh("/workspace/automation");
}

export async function createOrganizationGoal(data:FormData) {
  const metricKey=textValue(data,"metric_key",30), periodStart=textValue(data,"period_start",10), periodEnd=textValue(data,"period_end",10);
  const targetValue=Number(data.get("target_value")), currency=textValue(data,"currency",3)||"AOA";
  if(!["won_revenue","won_deals","new_contacts","marketing_clicks"].includes(metricKey)||!/^\d{4}-\d{2}-\d{2}$/.test(periodStart)||!/^\d{4}-\d{2}-\d{2}$/.test(periodEnd)||periodStart>periodEnd||!Number.isFinite(targetValue)||targetValue<=0||!["AOA","USD","EUR"].includes(currency)) redirect("/workspace/analytics?error=goal");
  const {supabase,user,org}=await adminOnly();
  const {error}=await supabase.from("organization_goals").upsert({organization_id:org,metric_key:metricKey,period_start:periodStart,period_end:periodEnd,target_value:targetValue,currency,created_by:user.id,updated_at:new Date().toISOString()},{onConflict:"organization_id,metric_key,period_start,period_end,currency"});
  if(error) redirect("/workspace/analytics?error=goal");
  refresh("/workspace/analytics"); redirect("/workspace/analytics?saved=goal");
}

export async function createApiKey(data: FormData) {
  const {supabase,user,org}=await adminOnly();
  const name=textValue(data,"name",100);
  if(name.length<2) redirect("/workspace/developer?error=validation");
  const raw=`sm_live_${randomBytes(32).toString("base64url")}`;
  const hash=createHash("sha256").update(raw).digest("hex");
  const scopes=["read","write"];
  const {error}=await supabase.from("api_keys").insert({organization_id:org,name,key_prefix:raw.slice(0,16),key_hash:hash,scopes,created_by:user.id});
  if(error) redirect("/workspace/developer?error=key");
  const jar=await cookies();
  jar.set("sellmore_once_api_key",raw,{httpOnly:true,secure:process.env.NODE_ENV==="production",sameSite:"strict",path:"/",maxAge:300});
  refresh("/workspace/developer"); redirect("/workspace/developer?key=created");
}
export async function revokeApiKey(data: FormData) {
  const id=textValue(data,"id",64);
  const {supabase,org}=await adminOnly();
  const {error}=await supabase.from("api_keys").update({revoked_at:new Date().toISOString()}).eq("id",id).eq("organization_id",org);
  if(error) redirect("/workspace/developer?error=key");
  refresh("/workspace/developer");
}
export async function clearOneTimeSecret() {
  const jar=await cookies();
  jar.delete("sellmore_once_api_key"); jar.delete("sellmore_once_webhook_secret");
  redirect("/workspace/developer");
}
export async function createWebhook(data: FormData) {
  const {supabase,user,org}=await adminOnly();
  const name=textValue(data,"name",100), endpoint=textValue(data,"endpoint_url",1000);
  if(name.length<2||!validUrl(endpoint)||!endpoint.startsWith("https://")) redirect("/workspace/developer?error=webhook");
  const secret=randomBytes(32).toString("hex");
  const hash=createHash("sha256").update(secret).digest("hex");
  const events=textValue(data,"events",300).split(",").map(x=>x.trim()).filter(Boolean).slice(0,12);
  const {error}=await supabase.from("webhooks").insert({organization_id:org,name,endpoint_url:endpoint,events,secret_hash:hash,is_enabled:false,created_by:user.id});
  if(error) redirect("/workspace/developer?error=webhook");
  const jar=await cookies();
  jar.set("sellmore_once_webhook_secret",secret,{httpOnly:true,secure:process.env.NODE_ENV==="production",sameSite:"strict",path:"/",maxAge:300});
  refresh("/workspace/developer"); redirect("/workspace/developer?webhook=created");
}

export async function saveReport(data: FormData) {
  const name=textValue(data,"name",120), type=textValue(data,"report_type",30);
  if(name.length<2||!["contacts","deals","marketing","tasks","projects"].includes(type)) redirect("/reports?error=report");
  const {supabase,user,org}=await workspace();
  const {error}=await supabase.from("saved_reports").insert({organization_id:org,name,report_type:type,filters:{},created_by:user.id});
  if(error) redirect("/reports?error=report");
  refresh("/reports"); redirect("/reports?saved=report");
}

export async function importContactsCsv(data: FormData) {
  const csv=textValue(data,"csv",250000);
  if(!csv) redirect("/crm/import?error=empty");
  const parse=(line:string)=>{const out:string[]=[];let value="",quoted=false;for(let i=0;i<line.length;i++){const ch=line[i];if(ch==='"'&&line[i+1]==='"'&&quoted){value+='"';i++;}else if(ch==='"'){quoted=!quoted;}else if(ch===","&&!quoted){out.push(value.trim());value="";}else{value+=ch;}}out.push(value.trim());return out;};
  const lines=csv.replace(/^\uFEFF/,"").split(/\r?\n/).filter(x=>x.trim());
  if(lines.length<2) redirect("/crm/import?error=empty");
  const headers=parse(lines[0]).map(x=>x.toLowerCase());
  const index=(...names:string[])=>headers.findIndex(h=>names.includes(h));
  const first=index("first_name","nome","name"), last=index("last_name","apelido"), email=index("email"), phone=index("phone","telefone"), company=index("company","empresa"), source=index("source","origem");
  if(first<0) redirect("/crm/import?error=headers");
  const rows=lines.slice(1,1001).map(line=>{const cells=parse(line);return {first_name:(cells[first]||"").slice(0,80),last_name:last>=0?(cells[last]||"").slice(0,80)||null:null,email:email>=0?(cells[email]||"").slice(0,254).toLowerCase()||null:null,phone:phone>=0?(cells[phone]||"").slice(0,40)||null:null,company:company>=0?(cells[company]||"").slice(0,120)||null:null,source:source>=0?(cells[source]||"").slice(0,80)||null:null};}).filter(r=>r.first_name.length>=2);
  if(!rows.length) redirect("/crm/import?error=rows");
  const {supabase,user,org}=await workspace();
  const payload=rows.map(r=>({...r,organization_id:org,created_by:user.id}));
  const {error}=await supabase.from("contacts").insert(payload);
  if(error) redirect("/crm/import?error=save");
  refresh("/crm","/crm/import"); redirect(`/crm/import?imported=${payload.length}`);
}

export async function linkContactToCompany(data:FormData) {
 const contactId=textValue(data,"contact_id",64), companyId=textValue(data,"company_id",64);
 const {supabase,org}=await workspace();
 let companyName:string|null=null;
 if(companyId){const {data:company}=await supabase.from("companies").select("id,name").eq("id",companyId).eq("organization_id",org).maybeSingle();if(!company) redirect("/workspace/companies?error=relation");companyName=company.name;}
 const {error}=await supabase.from("contacts").update({company_id:companyId||null,company:companyName}).eq("id",contactId).eq("organization_id",org);
 if(error) redirect("/workspace/companies?error=relation");
 refresh("/workspace/companies","/workspace/segments","/crm",`/crm/contacts/${contactId}`);
 redirect("/workspace/companies?saved=link");
}
