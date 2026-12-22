-- API credentials and audit logs. These tables are server-managed only.
create table if not exists public.integration_api_keys (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  name text not null check (char_length(btrim(name)) between 2 and 80),
  key_prefix text not null,
  key_hash text not null unique,
  scopes text[] not null default '{}',
  expires_at timestamptz,
  revoked_at timestamptz,
  last_used_at timestamptz,
  request_count bigint not null default 0,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);
create index if not exists integration_api_keys_org_created_idx
  on public.integration_api_keys(organization_id, created_at desc);
create index if not exists integration_api_keys_active_idx
  on public.integration_api_keys(key_hash) where revoked_at is null;

create table if not exists public.integration_api_logs (
  id bigint generated always as identity primary key,
  api_key_id uuid references public.integration_api_keys(id) on delete set null,
  organization_id uuid references public.organizations(id) on delete cascade,
  method text not null,
  path text not null,
  status_code integer not null,
  created_at timestamptz not null default now()
);
create index if not exists integration_api_logs_key_created_idx
  on public.integration_api_logs(api_key_id, created_at desc);
create index if not exists integration_api_logs_org_created_idx
  on public.integration_api_logs(organization_id, created_at desc);

alter table public.integration_api_keys enable row level security;
alter table public.integration_api_logs enable row level security;

-- No browser/client role receives access. Only server routes using a server-side
-- Supabase secret/service key can manage credentials and audit records.
revoke all on public.integration_api_keys from anon, authenticated;
revoke all on public.integration_api_logs from anon, authenticated;
