create table public.organization_settings (
  organization_id uuid primary key references public.organizations(id) on delete cascade,
  visual_theme jsonb not null default '{}'::jsonb
    check (jsonb_typeof(visual_theme) = 'object'),
  updated_by uuid references auth.users(id) on delete set null,
  updated_at timestamptz not null default now()
);

alter table public.organization_settings enable row level security;

create policy "members can read organization visual settings"
  on public.organization_settings for select to authenticated
  using (public.is_org_member(organization_id));

create policy "owners and admins can create organization visual settings"
  on public.organization_settings for insert to authenticated
  with check (
    exists (
      select 1 from public.organization_members m
      where m.organization_id = organization_settings.organization_id
        and m.user_id = (select auth.uid())
        and m.role in ('owner','admin')
    )
    and updated_by = (select auth.uid())
  );

create policy "owners and admins can update organization visual settings"
  on public.organization_settings for update to authenticated
  using (
    exists (
      select 1 from public.organization_members m
      where m.organization_id = organization_settings.organization_id
        and m.user_id = (select auth.uid())
        and m.role in ('owner','admin')
    )
  )
  with check (
    exists (
      select 1 from public.organization_members m
      where m.organization_id = organization_settings.organization_id
        and m.user_id = (select auth.uid())
        and m.role in ('owner','admin')
    )
    and updated_by = (select auth.uid())
  );

create policy "owners and admins can reset organization visual settings"
  on public.organization_settings for delete to authenticated
  using (
    exists (
      select 1 from public.organization_members m
      where m.organization_id = organization_settings.organization_id
        and m.user_id = (select auth.uid())
        and m.role in ('owner','admin')
    )
  );

grant select, insert, update, delete on public.organization_settings to authenticated;
