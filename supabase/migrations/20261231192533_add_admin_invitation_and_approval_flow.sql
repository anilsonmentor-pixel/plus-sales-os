create table if not exists public.platform_admin_invitations (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  role text not null default 'admin' check (role in ('admin', 'support')),
  status text not null default 'pending' check (status in ('pending', 'registered', 'approved', 'revoked')),
  created_by uuid not null references auth.users(id),
  approved_by uuid references auth.users(id),
  created_at timestamptz not null default now(),
  registered_at timestamptz,
  approved_at timestamptz,
  updated_at timestamptz not null default now(),
  constraint platform_admin_invitations_email_lowercase check (email = lower(email))
);

alter table public.platform_admin_invitations enable row level security;
grant select, insert, update on public.platform_admin_invitations to authenticated;
revoke all on public.platform_admin_invitations from anon;

drop policy if exists platform_admin_invitations_admin_read on public.platform_admin_invitations;
create policy platform_admin_invitations_admin_read
on public.platform_admin_invitations for select to authenticated
using (public.is_platform_admin());

drop policy if exists platform_admin_invitations_admin_insert on public.platform_admin_invitations;
create policy platform_admin_invitations_admin_insert
on public.platform_admin_invitations for insert to authenticated
with check (public.is_platform_admin() and created_by = auth.uid() and status = 'pending');

drop policy if exists platform_admin_invitations_admin_update on public.platform_admin_invitations;
create policy platform_admin_invitations_admin_update
on public.platform_admin_invitations for update to authenticated
using (public.is_platform_admin())
with check (public.is_platform_admin());

grant select, update on public.platform_admins to authenticated;
drop policy if exists platform_admins_admin_update on public.platform_admins;
create policy platform_admins_admin_update
on public.platform_admins for update to authenticated
using (public.is_platform_admin() and role <> 'owner')
with check (public.is_platform_admin() and role <> 'owner');

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create or replace function private.attach_platform_admin_invitation()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  invitation public.platform_admin_invitations%rowtype;
begin
  select * into invitation
  from public.platform_admin_invitations
  where email = lower(new.email)
    and status = 'pending'
  for update;

  if found then
    insert into public.platform_admins
      (user_id, email, role, status, created_by)
    values
      (new.id, lower(new.email), invitation.role, 'pending', invitation.created_by)
    on conflict (user_id) do nothing;

    update public.platform_admin_invitations
    set status = 'registered',
        registered_at = now(),
        updated_at = now()
    where id = invitation.id;
  end if;

  return new;
end;
$$;

revoke all on function private.attach_platform_admin_invitation() from public, anon, authenticated;

drop trigger if exists attach_platform_admin_invitation on auth.users;
create trigger attach_platform_admin_invitation
after insert on auth.users
for each row execute function private.attach_platform_admin_invitation();

drop policy if exists platform_admins_admin_update on public.platform_admins;
create policy platform_admins_admin_update
on public.platform_admins for update to authenticated
using (public.is_platform_admin() and role <> 'owner')
with check (public.is_platform_admin() and role <> 'owner');
