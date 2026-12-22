-- First operational layer of the Marketing module: editorial content calendar.
create table if not exists public.marketing_posts (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  title text not null check (char_length(title) between 2 and 160),
  platform text not null check (platform in ('facebook','instagram','linkedin','tiktok','youtube','other')),
  caption text not null default '',
  campaign text,
  media_url text,
  scheduled_at timestamptz,
  status text not null default 'draft' check (status in ('draft','ready','scheduled','published','archived')),
  created_by uuid default auth.uid() references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists marketing_posts_org_schedule_idx
  on public.marketing_posts(organization_id, scheduled_at asc);
create index if not exists marketing_posts_org_status_idx
  on public.marketing_posts(organization_id, status);

alter table public.marketing_posts enable row level security;
revoke all on public.marketing_posts from anon, public;
grant select, insert, update, delete on public.marketing_posts to authenticated;

drop policy if exists "members manage marketing posts" on public.marketing_posts;
create policy "members manage marketing posts" on public.marketing_posts
for all to authenticated
using (
  public.is_org_member(organization_id)
  and ((select (auth.jwt()->>'is_anonymous')::boolean) is false)
)
with check (
  public.is_org_member(organization_id)
  and ((select (auth.jwt()->>'is_anonymous')::boolean) is false)
);
