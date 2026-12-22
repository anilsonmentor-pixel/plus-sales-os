-- Atomic contract payment reservation and state transitions.
-- SECURITY INVOKER keeps table access subject to grants and tenant RLS.
create or replace function public.create_contract_payment(
  target_proposal_id uuid,
  target_organization_id uuid,
  payment_amount numeric,
  payment_currency text,
  payment_method text,
  payment_reference text default null
)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  member_role text;
  proposal_row record;
  allocated numeric(18,2);
  new_payment_id uuid;
begin
  if auth.uid() is null then raise exception 'Authentication required'; end if;
  select m.role into member_role
  from public.organization_members m
  where m.organization_id = target_organization_id and m.user_id = (select auth.uid());
  if member_role is null or member_role not in ('owner','admin') then raise exception 'Payment permission denied'; end if;

  if payment_amount is null or payment_amount <= 0 or payment_amount <> round(payment_amount,2) then
    raise exception 'Invalid payment amount';
  end if;
  if payment_currency not in ('AOA','USD','EUR') then raise exception 'Invalid payment currency'; end if;
  if payment_method not in ('multicaixa_express','bank_transfer','visa','mastercard','other') then
    raise exception 'Invalid payment method';
  end if;
  if length(coalesce(payment_reference,'')) > 120 then raise exception 'Invalid payment reference'; end if;

  perform pg_advisory_xact_lock(hashtext(target_proposal_id::text), hashtext(target_organization_id::text));

  select p.id,p.contact_id,p.amount,p.currency,p.status
  into proposal_row
  from public.proposals p
  where p.id = target_proposal_id and p.organization_id = target_organization_id
  for update;

  if not found or proposal_row.status <> 'accepted' then raise exception 'Proposal is not accepted'; end if;
  if proposal_row.currency <> payment_currency then raise exception 'Payment currency does not match proposal'; end if;

  select coalesce(sum(p.amount),0) into allocated
  from public.payments p
  where p.proposal_id = target_proposal_id
    and p.organization_id = target_organization_id
    and p.status not in ('rejected','refunded');

  if allocated + payment_amount > proposal_row.amount then
    raise exception 'Payment exceeds remaining contract allocation';
  end if;

  insert into public.payments(
    organization_id,contact_id,proposal_id,amount,currency,method,reference,status
  ) values (
    target_organization_id,proposal_row.contact_id,target_proposal_id,
    payment_amount,payment_currency,payment_method,nullif(btrim(payment_reference),''),'pending'
  ) returning id into new_payment_id;

  return new_payment_id;
end;
$$;

create or replace function public.review_contract_payment(
  target_payment_id uuid,
  target_organization_id uuid,
  next_status text
)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
declare
  member_role text;
  payment_row public.payments%rowtype;
  proposal_row record;
  allocated numeric(18,2);
begin
  if auth.uid() is null then raise exception 'Authentication required'; end if;
  select m.role into member_role
  from public.organization_members m
  where m.organization_id = target_organization_id and m.user_id = (select auth.uid());
  if member_role is null or member_role not in ('owner','admin') then raise exception 'Payment permission denied'; end if;

  select p.* into payment_row
  from public.payments p
  where p.id = target_payment_id and p.organization_id = target_organization_id;
  if not found then raise exception 'Payment not found'; end if;

  if payment_row.proposal_id is null then raise exception 'Payment proposal is missing'; end if;
  perform pg_advisory_xact_lock(hashtext(payment_row.proposal_id::text), hashtext(target_organization_id::text));

  select p.* into payment_row
  from public.payments p
  where p.id = target_payment_id and p.organization_id = target_organization_id
  for update;
  if not found then raise exception 'Payment not found'; end if;

  if payment_row.status = next_status then return; end if;
  if not (
    (payment_row.status = 'pending' and next_status in ('under_review','confirmed','rejected'))
    or (payment_row.status = 'under_review' and next_status in ('confirmed','rejected'))
    or (payment_row.status = 'confirmed' and next_status = 'refunded')
  ) then raise exception 'Invalid payment status transition'; end if;

  if next_status = 'confirmed' then
    select p.id,p.amount,p.currency,p.status into proposal_row
    from public.proposals p
    where p.id = payment_row.proposal_id and p.organization_id = target_organization_id
    for update;
    if not found or proposal_row.status <> 'accepted' then raise exception 'Payment proposal is not accepted'; end if;
    if proposal_row.currency <> payment_row.currency then raise exception 'Payment currency does not match proposal'; end if;

    select coalesce(sum(p.amount),0) into allocated
    from public.payments p
    where p.proposal_id = payment_row.proposal_id
      and p.organization_id = target_organization_id
      and p.status not in ('rejected','refunded');
    if allocated > proposal_row.amount then raise exception 'Payment exceeds contract allocation'; end if;
  end if;

  update public.payments
  set status = next_status,
      paid_at = case when next_status = 'confirmed' then coalesce(paid_at,now()) else paid_at end
  where id = target_payment_id and organization_id = target_organization_id;
end;
$$;

revoke all on function public.create_contract_payment(uuid,uuid,numeric,text,text,text) from public, anon;
revoke all on function public.review_contract_payment(uuid,uuid,text) from public, anon;
grant execute on function public.create_contract_payment(uuid,uuid,numeric,text,text,text) to authenticated;
grant execute on function public.review_contract_payment(uuid,uuid,text) to authenticated;
