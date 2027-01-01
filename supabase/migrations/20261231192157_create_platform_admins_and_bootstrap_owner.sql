create table if not exists public.platform_admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  role text not null default 'admin' check (role in ('owner', 'admin', 'support')),
  status text not null default 'pending' check (status in ('pending', 'active', 'suspended', 'revoked')),
  created_by uuid references auth.users(id) on delete set null,
  approved_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  approved_at timestamptz,
  updated_at timestamptz not null default now(),
  constraint platform_admins_email_lowercase check (email = lower(email))
);

create index if not exists platform_admins_status_idx on public.platform_admins(status);

create or replace function public.is_platform_admin()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select exists (
    select 1
    from public.platform_admins pa
    where pa.user_id = auth.uid()
      and pa.status = 'active'
  );
$$;

revoke all on function public.is_platform_admin() from public;
grant execute on function public.is_platform_admin() to authenticated;

alter table public.platform_admins enable row level security;

drop policy if exists platform_admins_read_self_or_admin on public.platform_admins;
create policy platform_admins_read_self_or_admin
on public.platform_admins
for select
to authenticated
using (user_id = auth.uid() or public.is_platform_admin());

revoke insert, update, delete on public.platform_admins from anon, authenticated;

insert into public.platform_admins
  (user_id, email, role, status, approved_by, approved_at)
select
  u.id,
  lower(u.email),
  'owner',
  'active',
  u.id,
  now()
from auth.users u
where lower(u.email) = lower('anilsonmentor@gmail.com')
  and u.email_confirmed_at is not null
on conflict (user_id) do update
set email = excluded.email,
    role = 'owner',
    status = 'active',
    approved_by = coalesce(public.platform_admins.approved_by, excluded.approved_by),
    approved_at = coalesce(public.platform_admins.approved_at, excluded.approved_at),
    updated_at = now();
