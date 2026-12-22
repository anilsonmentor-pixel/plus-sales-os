-- Organization-level workspace settings, editable by owners and admins.
create table if not exists public.organization_settings (
  organization_id uuid primary key references public.organizations(id) on delete cascade,
  settings jsonb not null default '{
    "brand": {"display_name": "", "logo_url": "", "primary_color": "#172b4d", "accent_color": "#315efb"},
    "workspace": {"language": "pt", "timezone": "Africa/Luanda", "currency": "AOA", "date_format": "DD/MM/YYYY"},
    "modules": {"crm": true, "projects": true, "marketing": true, "finance": true, "integrations": true},
    "notifications": {"email": true, "in_app": true, "weekly_summary": false},
    "public": {"website": "", "support_email": "", "description": ""}
  }'::jsonb,
  updated_by uuid references auth.users(id) on delete set null,
  updated_at timestamptz not null default now()
);

alter table public.organization_settings enable row level security;

create policy "members can view workspace settings"
on public.organization_settings for select to authenticated
using (public.is_org_member(organization_id));

create policy "admins can insert workspace settings"
on public.organization_settings for insert to authenticated
with check (public.is_org_admin(organization_id));

create policy "admins can update workspace settings"
on public.organization_settings for update to authenticated
using (public.is_org_admin(organization_id))
with check (public.is_org_admin(organization_id));

create policy "admins can update organization profile"
on public.organizations for update to authenticated
using (public.is_org_admin(id))
with check (public.is_org_admin(id));

grant select, insert, update on public.organization_settings to authenticated;
grant update on public.organizations to authenticated;
