create or replace function private.attach_existing_platform_admin_invitation()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  matched_user_id uuid;
begin
  if new.status <> 'pending' then
    return new;
  end if;

  select u.id into matched_user_id
  from auth.users u
  where lower(u.email) = new.email
  limit 1;

  if matched_user_id is not null then
    insert into public.platform_admins
      (user_id, email, role, status, created_by)
    values
      (matched_user_id, new.email, new.role, 'pending', new.created_by)
    on conflict (user_id) do nothing;

    update public.platform_admin_invitations
    set status = 'registered',
        registered_at = now(),
        updated_at = now()
    where id = new.id;
  end if;

  return new;
end;
$$;

revoke all on function private.attach_existing_platform_admin_invitation() from public, anon, authenticated;

drop trigger if exists attach_existing_platform_admin_invitation on public.platform_admin_invitations;
create trigger attach_existing_platform_admin_invitation
after insert or update on public.platform_admin_invitations
for each row execute function private.attach_existing_platform_admin_invitation();
