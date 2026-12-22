create table if not exists public.organization_subscriptions (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null unique references public.organizations(id) on delete cascade,
  plan_key text not null check (plan_key in ('free_trial','starter','growth','scale')),
  status text not null check (status in ('trialing','active','past_due','canceled','expired')),
  trial_started_at timestamptz,
  trial_ends_at timestamptz,
  current_period_start timestamptz,
  current_period_end timestamptz,
  payment_provider text,
  provider_customer_id text,
  provider_subscription_id text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint trial_dates_valid check (
    (plan_key <> 'free_trial') or
    (trial_started_at is not null and trial_ends_at is not null and trial_ends_at > trial_started_at)
  )
);

create index if not exists organization_subscriptions_status_idx
  on public.organization_subscriptions(status, trial_ends_at);

alter table public.organization_subscriptions enable row level security;

create policy "members view organization subscription"
on public.organization_subscriptions
for select to authenticated
using (public.is_org_member(organization_id));

create or replace function public.start_organization_free_trial(target_organization_id uuid)
returns timestamptz
language plpgsql
security definer
set search_path = ''
as $$
declare trial_end timestamptz;
begin
  if auth.uid() is null then raise exception 'Authentication required'; end if;
  if not exists (
    select 1 from public.organization_members m
    where m.organization_id = target_organization_id
      and m.user_id = auth.uid()
      and m.role = 'owner'
  ) then raise exception 'Only the workspace owner can start the free trial'; end if;
  if exists (
    select 1 from public.organization_subscriptions s
    where s.organization_id = target_organization_id
  ) then raise exception 'A subscription or trial already exists for this workspace'; end if;
  trial_end := now() + interval '14 days';
  insert into public.organization_subscriptions (
    organization_id, plan_key, status, trial_started_at, trial_ends_at,
    current_period_start, current_period_end
  ) values (
    target_organization_id, 'free_trial', 'trialing', now(), trial_end, now(), trial_end
  );
  return trial_end;
end;
$$;

revoke all on function public.start_organization_free_trial(uuid) from public, anon;
grant execute on function public.start_organization_free_trial(uuid) to authenticated;
grant select on public.organization_subscriptions to authenticated;
