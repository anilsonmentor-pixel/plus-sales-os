create table if not exists public.conversation_tags (
  organization_id uuid not null references public.organizations(id) on delete cascade,
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  tag_id uuid not null references public.crm_tags(id) on delete cascade,
  created_by uuid references auth.users(id) on delete set null default auth.uid(),
  created_at timestamptz not null default now(),
  primary key (conversation_id, tag_id)
);
create index if not exists conversation_tags_org_idx on public.conversation_tags(organization_id, conversation_id);
alter table public.conversation_tags enable row level security;
drop policy if exists conversation_tags_read on public.conversation_tags;
create policy conversation_tags_read on public.conversation_tags for select to authenticated
using (public.is_org_member(organization_id));
drop policy if exists conversation_tags_insert on public.conversation_tags;
create policy conversation_tags_insert on public.conversation_tags for insert to authenticated
with check (
  public.is_org_member(organization_id)
  and exists (select 1 from public.conversations c where c.id=conversation_id and c.organization_id=organization_id)
  and exists (select 1 from public.crm_tags t where t.id=tag_id and t.organization_id=organization_id)
);
drop policy if exists conversation_tags_delete on public.conversation_tags;
create policy conversation_tags_delete on public.conversation_tags for delete to authenticated
using (public.is_org_member(organization_id));

create table if not exists public.approval_requests (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  title text not null check (char_length(title) between 2 and 180),
  description text,
  entity_type text not null default 'other' check (entity_type in ('deal','marketing_post','task','project','other')),
  entity_id uuid,
  requested_by uuid not null references auth.users(id),
  assigned_to uuid references auth.users(id),
  status text not null default 'pending' check (status in ('pending','approved','rejected','cancelled')),
  decision_note text,
  decided_by uuid references auth.users(id),
  decided_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists approval_requests_org_status_idx on public.approval_requests(organization_id,status,created_at desc);
create index if not exists approval_requests_assignee_idx on public.approval_requests(assigned_to,status);
alter table public.approval_requests enable row level security;
drop policy if exists approval_requests_read on public.approval_requests;
create policy approval_requests_read on public.approval_requests for select to authenticated
using (public.is_org_member(organization_id));
drop policy if exists approval_requests_insert on public.approval_requests;
create policy approval_requests_insert on public.approval_requests for insert to authenticated
with check (public.is_org_member(organization_id) and requested_by=(select auth.uid()));
drop policy if exists approval_requests_update on public.approval_requests;
create policy approval_requests_update on public.approval_requests for update to authenticated
using (
  public.is_org_member(organization_id)
  and exists (select 1 from public.organization_members m where m.organization_id=approval_requests.organization_id and m.user_id=(select auth.uid()) and m.role in ('owner','admin'))
)
with check (
  public.is_org_member(organization_id)
  and exists (select 1 from public.organization_members m where m.organization_id=approval_requests.organization_id and m.user_id=(select auth.uid()) and m.role in ('owner','admin'))
);
grant select, insert, delete on public.conversation_tags to authenticated;
grant select, insert, update on public.approval_requests to authenticated;