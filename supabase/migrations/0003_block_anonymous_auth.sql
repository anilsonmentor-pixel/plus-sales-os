-- Block anonymous Auth users from organization-scoped data.
-- Supabase anonymous Auth users use the authenticated Postgres role.
-- Preserve existing tenant boundaries and all existing records.

create or replace function public.is_org_member(target_org uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.organization_members m
    where m.organization_id = target_org
      and m.user_id = (select auth.uid())
      and ((select (auth.jwt()->>'is_anonymous')::boolean) is false)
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
    select 1
    from public.organization_members m
    where m.organization_id = target_org
      and m.user_id = (select auth.uid())
      and m.role in ('owner','admin')
      and ((select (auth.jwt()->>'is_anonymous')::boolean) is false)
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
  if auth.uid() is null
     or coalesce((auth.jwt()->>'is_anonymous')::boolean, true) then
    raise exception 'Permanent account required';
  end if;
  if char_length(trim(workspace_name)) not between 2 and 120 then
    raise exception 'Invalid workspace name';
  end if;
  insert into public.organizations(name, slug, created_by)
  values (trim(workspace_name), lower(trim(workspace_slug)), auth.uid())
  returning id into new_id;
  insert into public.organization_members(organization_id, user_id, role)
  values (new_id, auth.uid(), 'owner');
  return new_id;
end;
$$;

drop policy if exists "members can view their organizations" on public.organizations;
create policy "members can view their organizations" on public.organizations
for select to authenticated
using (
  public.is_org_member(id)
  and ((select (auth.jwt()->>'is_anonymous')::boolean) is false)
);

drop policy if exists "members can view organization membership" on public.organization_members;
create policy "members can view organization membership" on public.organization_members
for select to authenticated
using (
  public.is_org_member(organization_id)
  and ((select (auth.jwt()->>'is_anonymous')::boolean) is false)
);

drop policy if exists "members manage contacts" on public.contacts;
create policy "members manage contacts" on public.contacts
for all to authenticated
using (
  public.is_org_member(organization_id)
  and ((select (auth.jwt()->>'is_anonymous')::boolean) is false)
)
with check (
  public.is_org_member(organization_id)
  and ((select (auth.jwt()->>'is_anonymous')::boolean) is false)
);

drop policy if exists "members manage deals" on public.deals;
create policy "members manage deals" on public.deals
for all to authenticated
using (
  public.is_org_member(organization_id)
  and ((select (auth.jwt()->>'is_anonymous')::boolean) is false)
)
with check (
  public.is_org_member(organization_id)
  and ((select (auth.jwt()->>'is_anonymous')::boolean) is false)
  and (
    contact_id is null
    or exists (
      select 1 from public.contacts c
      where c.id = contact_id
        and c.organization_id = deals.organization_id
    )
  )
);

drop policy if exists "members manage tasks" on public.tasks;
create policy "members manage tasks" on public.tasks
for all to authenticated
using (
  public.is_org_member(organization_id)
  and ((select (auth.jwt()->>'is_anonymous')::boolean) is false)
)
with check (
  public.is_org_member(organization_id)
  and ((select (auth.jwt()->>'is_anonymous')::boolean) is false)
);

drop policy if exists "members view payments" on public.payments;
create policy "members view payments" on public.payments
for select to authenticated
using (
  public.is_org_member(organization_id)
  and ((select (auth.jwt()->>'is_anonymous')::boolean) is false)
);

drop policy if exists "admins manage payments" on public.payments;
create policy "admins manage payments" on public.payments
for all to authenticated
using (
  public.is_org_admin(organization_id)
  and ((select (auth.jwt()->>'is_anonymous')::boolean) is false)
)
with check (
  public.is_org_admin(organization_id)
  and ((select (auth.jwt()->>'is_anonymous')::boolean) is false)
);

-- Keep RPC access restricted to signed-in users; RLS helpers are called by policies.
revoke all on function public.create_workspace(text, text) from public, anon;
revoke all on function public.is_org_member(uuid) from public, anon;
revoke all on function public.is_org_admin(uuid) from public, anon;
grant execute on function public.create_workspace(text, text) to authenticated;
grant execute on function public.is_org_member(uuid) to authenticated;
grant execute on function public.is_org_admin(uuid) to authenticated;
