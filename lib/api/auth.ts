import { NextResponse } from "next/server";
import { createHash } from "node:crypto";
import { createClient } from "@/lib/supabase/server";

export type ApiContext =
 | { ok:true; supabase:Awaited<ReturnType<typeof createClient>>; user:{id:string;email?:string}; organizationId:string; role:string; scopes:string[]; apiKeyHash?:string }
 | { ok:false; response:NextResponse };

export async function requireApiWorkspace(requestOrRoles?:Request|string[], rolesArg?:string[]):Promise<ApiContext>{
 const request=Array.isArray(requestOrRoles)?undefined:requestOrRoles;
 const roles=Array.isArray(requestOrRoles)?requestOrRoles:rolesArg;
 const supabase=await createClient();
 if(request){
  const authorization=request.headers.get("authorization")??"";
  const bearer=authorization.match(/^Bearer\s+(sm_live_[A-Za-z0-9_-]+)$/i);
  if(bearer){
   const keyHash=createHash("sha256").update(bearer[1]).digest("hex");
   const {data,error}=await supabase.rpc("resolve_api_key",{p_key_hash:keyHash});
   const row=Array.isArray(data)?data[0]:data;
   if(error||!row?.organization_id) return {ok:false,response:NextResponse.json({error:{code:"INVALID_API_KEY",message:"A API key é inválida, expirada ou foi revogada."}},{status:401})};
   const scopes=(row.scopes??[]) as string[];
   const required=request.method==="GET"?"read":"write";
   if(!scopes.includes(required)) return {ok:false,response:NextResponse.json({error:{code:"INSUFFICIENT_SCOPE",message:"A chave não tem permissão para esta operação."}},{status:403})};
   const creatorId=row.creator_id??null;
   if(!creatorId) return {ok:false,response:NextResponse.json({error:{code:"INVALID_API_KEY",message:"A chave não tem um utilizador criador válido."}},{status:401})};
   const {data:creatorMembership}=await supabase.from("organization_members").select("role").eq("user_id",creatorId).eq("organization_id",row.organization_id).maybeSingle();
   if(!creatorMembership) return {ok:false,response:NextResponse.json({error:{code:"INVALID_API_KEY",message:"A chave deixou de pertencer a um membro activo da organização."}},{status:401})};
   if(roles?.length&&!roles.includes(creatorMembership.role)) return {ok:false,response:NextResponse.json({error:{code:"FORBIDDEN",message:"O utilizador criador da chave não tem a função necessária."}},{status:403})};
   return {ok:true,supabase,user:{id:creatorId},organizationId:row.organization_id,role:creatorMembership.role,scopes,apiKeyHash:keyHash};
  }
 }
 const {data:{user},error:authError}=await supabase.auth.getUser();
 if(authError||!user) return {ok:false,response:NextResponse.json({error:{code:"UNAUTHENTICATED",message:"A sessão é inválida ou expirou."}},{status:401})};
 const {data:membership,error}=await supabase.from("organization_members").select("organization_id,role").eq("user_id",user.id).limit(1).maybeSingle();
 if(error) return {ok:false,response:NextResponse.json({error:{code:"WORKSPACE_LOOKUP_FAILED",message:"Não foi possível identificar a organização."}},{status:500})};
 if(!membership) return {ok:false,response:NextResponse.json({error:{code:"WORKSPACE_REQUIRED",message:"O utilizador ainda não pertence a uma organização."}},{status:403})};
 if(roles&&!roles.includes(membership.role)) return {ok:false,response:NextResponse.json({error:{code:"FORBIDDEN",message:"Não tem permissões para esta operação."}},{status:403})};
 return {ok:true,supabase,user:{id:user.id,email:user.email},organizationId:membership.organization_id,role:membership.role,scopes:["read","write"]};
}

export async function recordApiRequest(context:ApiContext,request:Request,statusCode:number,startedAt:number){
 if(!context.ok||!context.apiKeyHash) return;
 const path=new URL(request.url).pathname;
 await context.supabase.rpc("log_api_request",{
  p_key_hash:context.apiKeyHash,
  p_method:request.method,
  p_path:path,
  p_status_code:statusCode,
  p_duration_ms:Math.max(0,Date.now()-startedAt)
 });
}

export function apiError(code:string,message:string,status=400){return NextResponse.json({error:{code,message}},{status});}
export async function readJson(request:Request):Promise<Record<string,unknown>|null>{try{const value:unknown=await request.json();return value&&typeof value==="object"&&!Array.isArray(value)?value as Record<string,unknown>:null;}catch{return null;}}
export function pagination(request:Request){const url=new URL(request.url);const page=Math.max(1,Math.floor(Number(url.searchParams.get("page")||1))||1);const limit=Math.min(100,Math.max(1,Math.floor(Number(url.searchParams.get("limit")||25))||25));return {page,limit,from:(page-1)*limit,to:page*limit-1};}
export function apiSuccess(data:unknown,meta?:Record<string,unknown>){return NextResponse.json({data,...(meta?{meta}:{})},{headers:{"Cache-Control":"private, no-store","X-API-Version":"1"}});}
