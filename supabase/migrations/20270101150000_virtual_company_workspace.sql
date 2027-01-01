-- Sellmore Virtual Company Workspace foundation.
-- Review and apply in a development Supabase project first. Production is not changed by this commit.

-- Keep the SECURITY DEFINER helper in a non-exposed schema.
create schema if not exists private;
revoke all on schema private from public, anon;
grant usage on schema private to authenticated;

create or replace function private.is_org_manager(target_org uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $
  select exists (
    select 1 from public.organization_members m
    where m.organization_id = target_org
      and m.user_id = (select auth.uid())
      and m.role in ('owner','admin','manager')
      and ((select (auth.jwt()->>'is_anonymous')::boolean) is false)
  );
$;
revoke all on function private.is_org_manager(uuid) from public, anon;
grant execute on function private.is_org_manager(uuid) to authenticated;

-- Public invoker wrapper is needed for the existing server-side RPC call.
create or replace function public.is_org_manager(target_org uuid)
returns boolean
language sql
stable
security invoker
set search_path = ''
as $
  select private.is_org_manager(target_org);
$;
revoke all on function public.is_org_manager(uuid) from public, anon;
grant execute on function public.is_org_manager(uuid) to authenticated;

create table if not exists public.company_profiles (
  organization_id uuid primary key references public.organizations(id) on delete cascade,
  display_name text not null check (char_length(btrim(display_name)) between 2 and 120),
  industry text check (industry is null or char_length(industry) <= 100),
  description text check (description is null or char_length(description) <= 1200),
  country_code text not null default 'AO' check (country_code ~ '^[A-Z]{2}$'),
  base_currency text not null default 'AOA' check (base_currency in ('AOA','USD','EUR')),
  timezone text not null default 'Africa/Luanda',
  website text check (website is null or char_length(website) <= 240),
  operating_stage text not null default 'idea' check (operating_stage in ('idea','pre_launch','operating')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.departments (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  code text not null check (code ~ '^[a-z][a-z0-9_]{1,48}$'),
  name text not null check (char_length(btrim(name)) between 2 and 80),
  description text check (description is null or char_length(description) <= 500),
  is_active boolean not null default true,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  unique (organization_id, code),
  unique (id, organization_id)
);
create index if not exists departments_org_active_idx on public.departments(organization_id, is_active);

create table if not exists public.employees (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  department_id uuid,
  user_id uuid,
  full_name text not null check (char_length(btrim(full_name)) between 2 and 140),
  email text check (email is null or char_length(email) <= 254),
  phone text check (phone is null or char_length(phone) <= 40),
  job_title text check (job_title is null or char_length(job_title) <= 100),
  employment_type text not null default 'collaborator' check (employment_type in ('employee','contractor','intern','collaborator')),
  status text not null default 'active' check (status in ('active','inactive','invited')),
  created_by uuid not null references auth.users(id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, organization_id),
  constraint employees_department_same_org_fk
    foreign key (department_id, organization_id)
    references public.departments(id, organization_id) on delete set null (department_id),
  constraint employees_user_is_org_member_fk
    foreign key (organization_id, user_id)
    references public.organization_members(organization_id, user_id)
    on delete set null (user_id)
);
create index if not exists employees_org_status_idx on public.employees(organization_id, status);
create unique index if not exists employees_org_email_unique_idx
  on public.employees(organization_id, lower(email)) where email is not null;

create table if not exists public.meetings (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  title text not null check (char_length(btrim(title)) between 2 and 180),
  description text check (description is null or char_length(description) <= 1500),
  meeting_type text not null default 'team' check (meeting_type in ('team','department','one_to_one','client','other')),
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  meeting_url text check (meeting_url is null or char_length(meeting_url) <= 500),
  agenda text check (agenda is null or char_length(agenda) <= 8000),
  minutes text check (minutes is null or char_length(minutes) <= 12000),
  status text not null default 'scheduled' check (status in ('scheduled','completed','cancelled')),
  created_by uuid not null references auth.users(id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, organization_id),
  constraint meetings_valid_time check (ends_at > starts_at)
);
create index if not exists meetings_org_start_idx on public.meetings(organization_id, starts_at desc);

create table if not exists public.meeting_attendees (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  meeting_id uuid not null,
  employee_id uuid not null,
  attendance_status text not null default 'invited' check (attendance_status in ('invited','accepted','declined','attended','absent')),
  created_at timestamptz not null default now(),
  unique (meeting_id, employee_id),
  constraint meeting_attendees_meeting_same_org_fk
    foreign key (meeting_id, organization_id)
    references public.meetings(id, organization_id) on delete cascade,
  constraint meeting_attendees_employee_same_org_fk
    foreign key (employee_id, organization_id)
    references public.employees(id, organization_id) on delete cascade
);
create index if not exists meeting_attendees_org_meeting_idx on public.meeting_attendees(organization_id, meeting_id);

create table if not exists public.cashflow_entries (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  direction text not null check (direction in ('inflow','outflow')),
  amount numeric(16,2) not null check (amount > 0),
  currency text not null default 'AOA' check (currency in ('AOA','USD','EUR')),
  category text not null check (char_length(btrim(category)) between 2 and 80),
  description text check (description is null or char_length(description) <= 1000),
  entry_date date not null default current_date,
  reference text check (reference is null or char_length(reference) <= 120),
  status text not null default 'recorded' check (status in ('recorded','voided')),
  created_by uuid not null references auth.users(id) on delete restrict,
  created_at timestamptz not null default now(),
  voided_by uuid references auth.users(id) on delete restrict,
  voided_at timestamptz,
  void_reason text check (void_reason is null or char_length(btrim(void_reason)) between 3 and 300),
  constraint cashflow_void_audit_check check (
    (status = 'recorded' and voided_by is null and voided_at is null and void_reason is null)
    or
    (status = 'voided' and voided_by is not null and voided_at is not null and void_reason is not null)
  )
);
create index if not exists cashflow_org_date_idx on public.cashflow_entries(organization_id, entry_date desc, currency);

create table if not exists public.financial_forecasts (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  period_start date not null check (extract(day from period_start) = 1),
  scenario text not null default 'base' check (scenario in ('conservative','base','optimistic')),
  currency text not null default 'AOA' check (currency in ('AOA','USD','EUR')),
  expected_inflow numeric(16,2) not null default 0 check (expected_inflow >= 0),
  expected_outflow numeric(16,2) not null default 0 check (expected_outflow >= 0),
  assumptions text check (assumptions is null or char_length(assumptions) <= 3000),
  created_by uuid not null references auth.users(id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (organization_id, period_start, scenario, currency)
);
create index if not exists financial_forecasts_org_period_idx
  on public.financial_forecasts(organization_id, period_start, scenario);

-- Every newly created organization receives a profile and a small, editable starter department set.
create or replace function public.initialize_company_workspace()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.company_profiles(organization_id, display_name)
  values (new.id, new.name)
  on conflict (organization_id) do nothing;

  insert into public.departments(organization_id, code, name, created_by)
  values
    (new.id, 'management', 'Direcção e Estratégia', new.created_by),
    (new.id, 'operations', 'Operações', new.created_by),
    (new.id, 'commercial', 'Comercial e Vendas', new.created_by),
    (new.id, 'finance', 'Finanças', new.created_by),
    (new.id, 'people', 'Administração e Pessoas', new.created_by)
  on conflict (organization_id, code) do nothing;
  return new;
end;
$$;

revoke all on function public.initialize_company_workspace() from public, anon, authenticated;
drop trigger if exists initialize_company_workspace_after_insert on public.organizations;
create trigger initialize_company_workspace_after_insert
after insert on public.organizations
for each row execute function public.initialize_company_workspace();

insert into public.company_profiles(organization_id, display_name)
select id, name from public.organizations
on conflict (organization_id) do nothing;

insert into public.departments(organization_id, code, name, created_by)
select o.id, d.code, d.name, o.created_by
from public.organizations o
cross join (values
  ('management','Direcção e Estratégia'),
  ('operations','Operações'),
  ('commercial','Comercial e Vendas'),
  ('finance','Finanças'),
  ('people','Administração e Pessoas')
) as d(code,name)
on conflict (organization_id, code) do nothing;

alter table public.company_profiles enable row level security;
alter table public.departments enable row level security;
alter table public.employees enable row level security;
alter table public.meetings enable row level security;
alter table public.meeting_attendees enable row level security;
alter table public.cashflow_entries enable row level security;
alter table public.financial_forecasts enable row level security;

create policy "members view company profile"
on public.company_profiles for select to authenticated
using (public.is_org_member(organization_id));
create policy "admins manage company profile"
on public.company_profiles for all to authenticated
using (public.is_org_admin(organization_id))
with check (public.is_org_admin(organization_id));

create policy "members view departments"
on public.departments for select to authenticated
using (public.is_org_member(organization_id));
create policy "managers manage departments"
on public.departments for all to authenticated
using (private.is_org_manager(organization_id))
with check (private.is_org_manager(organization_id));

create policy "members view employees"
on public.employees for select to authenticated
using (public.is_org_member(organization_id));
create policy "managers create employees"
on public.employees for insert to authenticated
with check (
  private.is_org_manager(organization_id)
  and created_by = (select auth.uid())
  and (user_id is null or exists (
    select 1 from public.organization_members m
    where m.organization_id = employees.organization_id
      and m.user_id = employees.user_id
  ))
);
create policy "managers update employees"
on public.employees for update to authenticated
using (private.is_org_manager(organization_id))
with check (
  private.is_org_manager(organization_id)
  and (user_id is null or exists (
    select 1 from public.organization_members m
    where m.organization_id = employees.organization_id
      and m.user_id = employees.user_id
  ))
);

create policy "members view meetings"
on public.meetings for select to authenticated
using (public.is_org_member(organization_id));
create policy "managers create meetings"
on public.meetings for insert to authenticated
with check (private.is_org_manager(organization_id) and created_by = (select auth.uid()));
create policy "managers update meetings"
on public.meetings for update to authenticated
using (private.is_org_manager(organization_id))
with check (private.is_org_manager(organization_id));

create policy "members view meeting attendees"
on public.meeting_attendees for select to authenticated
using (public.is_org_member(organization_id));
create policy "managers manage meeting attendees"
on public.meeting_attendees for all to authenticated
using (private.is_org_manager(organization_id))
with check (private.is_org_manager(organization_id));

create policy "members view cashflow"
on public.cashflow_entries for select to authenticated
using (public.is_org_member(organization_id));
create policy "managers record cashflow"
on public.cashflow_entries for insert to authenticated
with check (private.is_org_manager(organization_id) and created_by = (select auth.uid()));
create policy "admins void cashflow"
on public.cashflow_entries for update to authenticated
using (public.is_org_admin(organization_id))
with check (
  public.is_org_admin(organization_id)
  and status = 'voided'
  and voided_by = (select auth.uid())
  and voided_at is not null
  and void_reason is not null
);
revoke update, delete on public.cashflow_entries from authenticated;
grant select, insert on public.cashflow_entries to authenticated;
grant update (status, voided_by, voided_at, void_reason) on public.cashflow_entries to authenticated;

create policy "members view financial forecasts"
on public.financial_forecasts for select to authenticated
using (public.is_org_member(organization_id));
create policy "managers create financial forecasts"
on public.financial_forecasts for insert to authenticated
with check (private.is_org_manager(organization_id) and created_by = (select auth.uid()));
create policy "managers update financial forecasts"
on public.financial_forecasts for update to authenticated
using (private.is_org_manager(organization_id))
with check (private.is_org_manager(organization_id));

revoke all on table public.company_profiles, public.departments, public.employees,
  public.meetings, public.meeting_attendees, public.cashflow_entries,
  public.financial_forecasts from public, anon;

grant select, insert, update on public.company_profiles to authenticated;
grant select, insert, update on public.departments to authenticated;
grant select, insert, update on public.employees to authenticated;
grant select, insert, update on public.meetings to authenticated;
grant select, insert, update, delete on public.meeting_attendees to authenticated;
grant select, insert, update on public.financial_forecasts to authenticated;
