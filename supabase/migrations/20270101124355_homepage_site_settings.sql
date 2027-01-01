-- Editor da página inicial +VENDAS.
-- Migração aditiva: não substitui as tabelas site_content/site_publications existentes
-- nem altera a função de autorização de administradores.

begin;

create table if not exists public.site_settings (
  id text primary key default 'main' check (id = 'main'),
  content jsonb not null default '{}'::jsonb
    check (jsonb_typeof(content) = 'object' and pg_column_size(content) < 200000),
  updated_at timestamptz not null default now(),
  updated_by uuid default auth.uid()
);

create table if not exists public.site_settings_history (
  id bigint generated always as identity primary key,
  content jsonb not null,
  saved_at timestamptz not null default now()
);

alter table public.site_settings enable row level security;
alter table public.site_settings_history enable row level security;

drop policy if exists site_settings_public_read on public.site_settings;
create policy site_settings_public_read
  on public.site_settings for select to anon, authenticated
  using (true);

drop policy if exists site_settings_admin_insert on public.site_settings;
create policy site_settings_admin_insert
  on public.site_settings for insert to authenticated
  with check (public.is_platform_admin());

drop policy if exists site_settings_admin_update on public.site_settings;
create policy site_settings_admin_update
  on public.site_settings for update to authenticated
  using (public.is_platform_admin())
  with check (public.is_platform_admin());

drop policy if exists site_settings_history_admin_read on public.site_settings_history;
create policy site_settings_history_admin_read
  on public.site_settings_history for select to authenticated
  using (public.is_platform_admin());

create or replace function public.archive_site_settings()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.site_settings_history(content) values (old.content);
  new.updated_at := now();
  new.updated_by := auth.uid();
  return new;
end;
$$;

revoke all on function public.archive_site_settings() from public, anon, authenticated;
drop trigger if exists site_settings_history_archive on public.site_settings;
create trigger site_settings_history_archive
  before update on public.site_settings
  for each row execute function public.archive_site_settings();

grant select on public.site_settings to anon, authenticated;
grant insert, update on public.site_settings to authenticated;
grant select on public.site_settings_history to authenticated;

commit;
