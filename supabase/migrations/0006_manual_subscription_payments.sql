-- Manual subscription checkout: private proofs and owner/admin validation.
create table if not exists public.subscription_payment_requests (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  submitted_by uuid not null references auth.users(id) on delete restrict,
  plan_key text not null check (plan_key in ('starter','growth','scale')),
  amount numeric(14,2) not null check (amount > 0),
  currency text not null default 'AOA' check (currency = 'AOA'),
  method text not null check (method in ('multicaixa_express','bank_transfer')),
  payer_reference text,
  proof_path text not null,
  status text not null default 'pending' check (status in ('pending','confirmed','rejected')),
  reviewed_by uuid references auth.users(id) on delete set null,
  reviewed_at timestamptz,
  review_note text,
  created_at timestamptz not null default now()
);
create index if not exists subscription_payment_requests_org_created_idx
  on public.subscription_payment_requests(organization_id,created_at desc);
alter table public.subscription_payment_requests enable row level security;
create policy "members view subscription payment requests"
on public.subscription_payment_requests for select to authenticated
using (public.is_org_member(organization_id));
create policy "members submit subscription payment requests"
on public.subscription_payment_requests for insert to authenticated
with check (
  public.is_org_member(organization_id)
  and submitted_by = auth.uid()
  and status = 'pending'
  and reviewed_by is null
  and reviewed_at is null
);
create policy "admins review subscription payment requests"
on public.subscription_payment_requests for update to authenticated
using (public.is_org_admin(organization_id))
with check (public.is_org_admin(organization_id));
grant select,insert,update on public.subscription_payment_requests to authenticated;

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('subscription-proofs','subscription-proofs',false,3145728,
  array['application/pdf','image/jpeg','image/png','image/webp'])
on conflict (id) do update set public=false,file_size_limit=3145728,
  allowed_mime_types=excluded.allowed_mime_types;

create policy "organization members upload subscription proofs"
on storage.objects for insert to authenticated
with check (
  bucket_id='subscription-proofs'
  and public.is_org_member(((storage.foldername(name))[1])::uuid)
);
create policy "organization admins read subscription proofs"
on storage.objects for select to authenticated
using (
  bucket_id='subscription-proofs'
  and public.is_org_admin(((storage.foldername(name))[1])::uuid)
);
