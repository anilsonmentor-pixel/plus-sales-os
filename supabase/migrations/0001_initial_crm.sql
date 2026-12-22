-- +SALES OS: initial multi-tenant CRM schema
-- Apply with Supabase migrations. Never disable RLS in production.

create extension if not exists pgcrypto;

create table if not exists public.organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 120),
  slug text not null unique check (slug ~ '^[a-z0-9][a-z0-9-]{1,58}[a-z0-9]$'),
  created_by uuid not null references auth.users(id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.organization_members (
  organization_id uuid not null references public.organizations(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'member' check (role in ('owner','admin','manager','sales','marketer','member')),
  created_at timestamptz not null default now(),
  primary key (organization_id, user_id)
);

create or replace function public.is_org_member(target_org uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.organization_members m
    where m.organization_id = target_org and m.user_id = (select auth.uid())
  );
$$;

create or replace function public.is_org_admin(target_org uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.organization_members m
    where m.organization_id = target_org
      and m.user_id = (select auth.uid())
      and m.role in ('owner','admin')
  );
$$;

create or replace function public.create_workspace(workspace_name text, workspace_slug text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare new_id uuid;
begin
  if auth.uid() is null then raise exception 'Authentication required'; end if;
  if char_length(trim(workspace_name)) not between 2 and 120 then raise exception 'Invalid workspace name'; end if;
  insert into public.organizations(name, slug, created_by)
  values (trim(workspace_name), lower(trim(workspace_slug)), auth.uid())
  returning id into new_id;
  insert into public.organization_members(organization_id, user_id, role)
  values (new_id, auth.uid(), 'owner');
  return new_id;
end;
$$;

create table if not exists public.contacts (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  first_name text not null,
  last_name text,
  email text,
  phone text,
  company text,
  source text,
  status text not null default 'lead' check (status in ('lead','prospect','customer','inactive')),
  notes text,
  created_by uuid default auth.uid() references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists contacts_org_created_idx on public.contacts(organization_id, created_at desc);
create index if not exists contacts_org_email_idx on public.contacts(organization_id, email);

create table if not exists public.deals (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  contact_id uuid references public.contacts(id) on delete set null,
  title text not null,
  amount numeric(14,2) not null default 0 check (amount >= 0),
  currency text not null default 'AOA' check (currency in ('AOA','USD','EUR')),
  stage text not null default 'new' check (stage in ('new','qualified','proposal','negotiation','won','lost')),
  expected_close_date date,
  owner_id uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists deals_org_stage_idx on public.deals(organization_id, stage);

create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  title text not null,
  description text,
  due_at timestamptz,
  status text not null default 'open' check (status in ('open','in_progress','done','cancelled')),
  assigned_to uuid references auth.users(id) on delete set null,
  created_by uuid default auth.uid() references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);
create index if not exists tasks_org_due_idx on public.tasks(organization_id, due_at);

create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  contact_id uuid references public.contacts(id) on delete set null,
  amount numeric(14,2) not null check (amount > 0),
  currency text not null default 'AOA' check (currency in ('AOA','USD','EUR')),
  method text not null check (method in ('multicaixa_express','bank_transfer','visa','mastercard','other')),
  status text not null default 'pending' check (status in ('pending','under_review','confirmed','rejected','refunded')),
  reference text,
  proof_url text,
  paid_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists payments_org_status_idx on public.payments(organization_id, status);

alter table public.organizations enable row level security;
alter table public.organization_members enable row level security;
alter table public.contacts enable row level security;
alter table public.deals enable row level security;
alter table public.tasks enable row level security;
alter table public.payments enable row level security;

create policy "members can view their organizations" on public.organizations
for select to authenticated using (public.is_org_member(id));

create policy "members can view organization membership" on public.organization_members
for select to authenticated using (public.is_org_member(organization_id));

create policy "members manage contacts" on public.contacts
for all to authenticated using (public.is_org_member(organization_id))
with check (public.is_org_member(organization_id));

create policy "members manage deals" on public.deals
for all to authenticated using (public.is_org_member(organization_id))
with check (
  public.is_org_member(organization_id)
  and (contact_id is null or exists (
    select 1 from public.contacts c
    where c.id = contact_id and c.organization_id = deals.organization_id
  ))
);

create policy "members manage tasks" on public.tasks
for all to authenticated using (public.is_org_member(organization_id))
with check (public.is_org_member(organization_id));

create policy "members view payments" on public.payments
for select to authenticated using (public.is_org_member(organization_id));
create policy "admins manage payments" on public.payments
for all to authenticated using (public.is_org_admin(organization_id))
with check (public.is_org_admin(organization_id));

grant execute on function public.create_workspace(text,text) to authenticated;
grant execute on function public.is_org_member(uuid) to authenticated;
grant execute on function public.is_org_admin(uuid) to authenticated;
