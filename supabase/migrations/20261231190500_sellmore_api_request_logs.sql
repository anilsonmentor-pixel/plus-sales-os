create table if not exists public.api_request_logs (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  api_key_id uuid references public.api_keys(id) on delete set null,
  method text not null check (method in ('GET','POST','PUT','PATCH','DELETE')),
  path text not null check (char_length(path) <= 300),
  status_code integer not null check (status_code between 100 and 599),
  duration_ms integer not null default 0 check (duration_ms >= 0),
  created_at timestamptz not null default now()
);
create index if not exists api_request_logs_org_created_idx on public.api_request_logs(organization_id,created_at desc);
create index if not exists api_request_logs_key_created_idx on public.api_request_logs(api_key_id,created_at desc);
alter table public.api_request_logs enable row level security;
drop policy if exists api_request_logs_select_member on public.api_request_logs;
create policy api_request_logs_select_member on public.api_request_logs for select to authenticated using (public.is_org_member(organization_id));
create or replace function public.log_api_request(p_key_hash text,p_method text,p_path text,p_status_code integer,p_duration_ms integer)
returns void language plpgsql security definer set search_path=public,pg_temp as $$
declare key_row public.api_keys%rowtype;
begin
  if p_key_hash is null or length(p_key_hash)<>64 then return; end if;
  select * into key_row from public.api_keys where key_hash=p_key_hash and revoked_at is null and (expires_at is null or expires_at>now()) limit 1;
  if not found then return; end if;
  insert into public.api_request_logs(organization_id,api_key_id,method,path,status_code,duration_ms)
  values(key_row.organization_id,key_row.id,case when p_method in ('GET','POST','PUT','PATCH','DELETE') then p_method else 'GET' end,left(coalesce(p_path,'/'),300),greatest(100,least(599,coalesce(p_status_code,200))),greatest(0,least(600000,coalesce(p_duration_ms,0))));
end; $$;
revoke all on function public.log_api_request(text,text,text,integer,integer) from public;
grant execute on function public.log_api_request(text,text,text,integer,integer) to anon,authenticated;
