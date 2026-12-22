-- Project expense ledger for project-level profitability reporting.
-- Expenses are append-only for managers; owners/admins may void with an audit reason.
create table if not exists public.project_expenses (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  project_id uuid not null references public.projects(id) on delete restrict,
  amount numeric(14,2) not null check (amount > 0),
  currency text not null check (currency in ('AOA','USD','EUR')),
  category text not null check (char_length(btrim(category)) between 2 and 60),
  description text check (description is null or char_length(description) <= 1000),
  spent_on date not null default current_date,
  status text not null default 'recorded' check (status in ('recorded','voided')),
  created_by uuid not null references auth.users(id) on delete restrict,
  created_at timestamptz not null default now(),
  voided_by uuid references auth.users(id) on delete restrict,
  voided_at timestamptz,
  void_reason text check (void_reason is null or char_length(btrim(void_reason)) between 3 and 300),
  constraint project_expenses_void_audit_check check (
    (status = 'recorded' and voided_by is null and voided_at is null and void_reason is null)
    or
    (status = 'voided' and voided_by is not null and voided_at is not null and void_reason is not null)
  )
);
create index if not exists project_expenses_org_project_date_idx
  on public.project_expenses (organization_id, project_id, spent_on desc);
alter table public.project_expenses enable row level security;
create policy "members view project expenses"
  on public.project_expenses for select to authenticated
  using (public.is_org_member(organization_id));
create policy "project managers record expenses"
  on public.project_expenses for insert to authenticated
  with check (
    exists (
      select 1 from public.organization_members m
      where m.organization_id = project_expenses.organization_id
        and m.user_id = (select auth.uid())
        and m.role in ('owner','admin','manager')
    )
    and exists (
      select 1 from public.projects p
      where p.id = project_expenses.project_id
        and p.organization_id = project_expenses.organization_id
    )
    and created_by = (select auth.uid())
    and status = 'recorded'
  );
create policy "admins void project expenses"
  on public.project_expenses for update to authenticated
  using (public.is_org_admin(organization_id))
  with check (
    public.is_org_admin(organization_id)
    and status = 'voided'
    and voided_by = (select auth.uid())
    and voided_at is not null
    and void_reason is not null
  );
revoke update, delete on public.project_expenses from authenticated;
grant select, insert on public.project_expenses to authenticated;
grant update (status, voided_by, voided_at, void_reason) on public.project_expenses to authenticated;
