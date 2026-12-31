create table if not exists public.organization_goals (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  metric_key text not null check (metric_key in ('won_revenue','won_deals','new_contacts','marketing_clicks')),
  period_start date not null,
  period_end date not null,
  target_value numeric(18,2) not null check (target_value > 0),
  currency text not null default 'AOA' check (currency in ('AOA','USD','EUR')),
  created_by uuid references auth.users(id) on delete set null default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (period_end >= period_start),
  unique (organization_id,metric_key,period_start,period_end,currency)
);
create index if not exists organization_goals_org_period_idx on public.organization_goals(organization_id,period_start,period_end);
alter table public.organization_goals enable row level security;
drop policy if exists organization_goals_read on public.organization_goals;
create policy organization_goals_read on public.organization_goals for select to authenticated
using (public.is_org_member(organization_id));
drop policy if exists organization_goals_insert on public.organization_goals;
create policy organization_goals_insert on public.organization_goals for insert to authenticated
with check (
  public.is_org_member(organization_id)
  and exists (select 1 from public.organization_members m where m.organization_id=organization_goals.organization_id and m.user_id=(select auth.uid()) and m.role in ('owner','admin'))
);
drop policy if exists organization_goals_update on public.organization_goals;
create policy organization_goals_update on public.organization_goals for update to authenticated
using (
  public.is_org_member(organization_id)
  and exists (select 1 from public.organization_members m where m.organization_id=organization_goals.organization_id and m.user_id=(select auth.uid()) and m.role in ('owner','admin'))
)
with check (
  public.is_org_member(organization_id)
  and exists (select 1 from public.organization_members m where m.organization_id=organization_goals.organization_id and m.user_id=(select auth.uid()) and m.role in ('owner','admin'))
);
grant select,insert,update on public.organization_goals to authenticated;