-- Payment review belongs to the platform operator, not each customer workspace.
drop policy if exists "members view subscription payment requests" on public.subscription_payment_requests;
drop policy if exists "admins review subscription payment requests" on public.subscription_payment_requests;
drop policy if exists "admins manage organization subscriptions" on public.organization_subscriptions;
drop policy if exists "organization admins read subscription proofs" on storage.objects;

create policy "submitters and platform admins view payment requests"
on public.subscription_payment_requests for select to authenticated
using (
  submitted_by = auth.uid()
  or coalesce(auth.jwt()->'app_metadata'->>'platform_role','') = 'admin'
);

create policy "platform admins review subscription payment requests"
on public.subscription_payment_requests for update to authenticated
using (coalesce(auth.jwt()->'app_metadata'->>'platform_role','') = 'admin')
with check (coalesce(auth.jwt()->'app_metadata'->>'platform_role','') = 'admin');

create policy "platform admins manage organization subscriptions"
on public.organization_subscriptions for all to authenticated
using (coalesce(auth.jwt()->'app_metadata'->>'platform_role','') = 'admin')
with check (coalesce(auth.jwt()->'app_metadata'->>'platform_role','') = 'admin');

create policy "platform admins read subscription proofs"
on storage.objects for select to authenticated
using (
  bucket_id='subscription-proofs'
  and coalesce(auth.jwt()->'app_metadata'->>'platform_role','') = 'admin'
);

create or replace function public.review_subscription_payment_request(
  target_request_id uuid,
  approve_payment boolean,
  internal_note text default null
)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
declare
  payment_row public.subscription_payment_requests%rowtype;
  period_start timestamptz := now();
begin
  if auth.uid() is null
     or coalesce(auth.jwt()->'app_metadata'->>'platform_role','') <> 'admin' then
    raise exception 'Platform administrator access required';
  end if;

  select * into payment_row
  from public.subscription_payment_requests r
  where r.id = target_request_id
  for update;

  if not found or payment_row.status <> 'pending' then
    raise exception 'Payment request is not pending';
  end if;

  if approve_payment then
    insert into public.organization_subscriptions (
      organization_id,plan_key,status,trial_started_at,trial_ends_at,
      current_period_start,current_period_end,payment_provider,
      provider_customer_id,provider_subscription_id,updated_at
    ) values (
      payment_row.organization_id,payment_row.plan_key,'active',null,null,
      period_start,period_start + interval '30 days','manual',
      null,null,period_start
    )
    on conflict (organization_id) do update set
      plan_key=excluded.plan_key,
      status='active',
      trial_started_at=null,
      trial_ends_at=null,
      current_period_start=excluded.current_period_start,
      current_period_end=excluded.current_period_end,
      payment_provider='manual',
      provider_customer_id=null,
      provider_subscription_id=null,
      updated_at=excluded.updated_at;
  end if;

  update public.subscription_payment_requests
  set status=case when approve_payment then 'confirmed' else 'rejected' end,
      reviewed_by=auth.uid(),
      reviewed_at=period_start,
      review_note=nullif(left(coalesce(internal_note,''),300),'')
  where id=target_request_id;
end;
$$;
revoke all on function public.review_subscription_payment_request(uuid,boolean,text) from public, anon;
grant execute on function public.review_subscription_payment_request(uuid,boolean,text) to authenticated;