-- Editor do site e área de formação online. Não altera nem apaga dados existentes.
begin;

-- ---------- Administrador da plataforma ----------
create table if not exists public.platform_admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.platform_admins enable row level security;

create or replace function public.is_platform_admin()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((auth.jwt()->>'is_anonymous')::boolean, false) is false
     and exists (select 1 from public.platform_admins a where a.user_id = (select auth.uid()));
$$;

-- ---------- Conteúdo editável do site ----------
create table if not exists public.site_settings (
  id text primary key default 'main' check (id = 'main'),
  content jsonb not null default '{}'::jsonb check (jsonb_typeof(content) = 'object' and pg_column_size(content) < 200000),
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

create or replace function public.keep_site_history()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.site_settings_history(content) values (old.content);
  new.updated_at := now();
  new.updated_by := auth.uid();
  return new;
end $$;
drop trigger if exists site_settings_history on public.site_settings;
create trigger site_settings_history before update on public.site_settings
  for each row execute function public.keep_site_history();

create policy site_read on public.site_settings for select to anon, authenticated using (true);
create policy site_insert on public.site_settings for insert to authenticated with check (public.is_platform_admin());
create policy site_update on public.site_settings for update to authenticated using (public.is_platform_admin()) with check (public.is_platform_admin());
create policy site_history_read on public.site_settings_history for select to authenticated using (public.is_platform_admin());

-- ---------- Formação ----------
create table if not exists public.courses (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 3 and 140),
  summary text not null default '',
  description text not null default '',
  category text not null default 'Marketing',
  level text not null default 'Iniciante',
  price numeric(12,2) not null default 0 check (price >= 0),
  currency text not null default 'AOA' check (currency in ('AOA','USD','EUR')),
  cover_url text not null default '',
  instructor_id uuid references auth.users(id) on delete set null,
  instructor_name text not null default '',
  instructor_bio text not null default '',
  payment_instructions text not null default '',
  published boolean not null default false,
  created_at timestamptz not null default now()
);
create table if not exists public.lessons (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  position int not null default 1,
  title text not null check (char_length(title) between 2 and 160),
  description text not null default '',
  video_url text not null default '' check (video_url = '' or video_url ~* '^https://'),
  meeting_url text not null default '' check (meeting_url = '' or meeting_url ~* '^https://'),
  materials_url text not null default '' check (materials_url = '' or materials_url ~* '^https://'),
  live_at timestamptz,
  is_preview boolean not null default false
);
create table if not exists public.enrollments (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete restrict,
  user_id uuid not null references auth.users(id) on delete cascade,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  payment_reference text not null default '' check (char_length(payment_reference) <= 120),
  student_name text not null default '',
  student_email text not null default '',
  amount numeric(12,2) not null default 0,
  currency text not null default 'AOA',
  created_at timestamptz not null default now(),
  reviewed_at timestamptz,
  reviewed_by uuid,
  unique (course_id, user_id)
);
create table if not exists public.lesson_progress (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  lesson_id uuid not null references public.lessons(id) on delete cascade,
  completed_at timestamptz not null default now(),
  primary key (user_id, lesson_id)
);
create index if not exists lessons_course_idx on public.lessons(course_id, position);
create index if not exists enrollments_user_idx on public.enrollments(user_id);
alter table public.courses enable row level security;
alter table public.lessons enable row level security;
alter table public.enrollments enable row level security;
alter table public.lesson_progress enable row level security;

create or replace function public.can_teach(target uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select public.is_platform_admin() or exists (
    select 1 from public.courses c where c.id = target and c.instructor_id = (select auth.uid()));
$$;
create or replace function public.is_enrolled(target uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.enrollments e
    where e.course_id = target and e.user_id = (select auth.uid()) and e.status = 'approved');
$$;

create policy courses_read on public.courses for select to anon, authenticated
  using (published or (auth.uid() is not null and (instructor_id = auth.uid() or public.is_platform_admin() or public.is_enrolled(id))));
create policy courses_admin on public.courses for all to authenticated
  using (public.is_platform_admin()) with check (public.is_platform_admin());

create policy lessons_read on public.lessons for select to authenticated
  using (public.can_teach(course_id) or public.is_enrolled(course_id)
    or (is_preview and exists (select 1 from public.courses c where c.id = course_id and c.published)));
create policy lessons_teach on public.lessons for all to authenticated
  using (public.can_teach(course_id)) with check (public.can_teach(course_id));

create policy enrollments_read on public.enrollments for select to authenticated
  using (user_id = auth.uid() or public.can_teach(course_id));
create policy enrollments_review on public.enrollments for update to authenticated
  using (public.is_platform_admin()) with check (public.is_platform_admin());

create policy progress_own on public.lesson_progress for all to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid() and exists (select 1 from public.lessons l where l.id = lesson_id));

-- Inscrição: o preço vem sempre do curso, nunca do browser.
create or replace function public.request_enrollment(target uuid, reference text default '')
returns text language plpgsql security definer set search_path = '' as $$
declare c public.courses; u record; new_status text;
begin
  if auth.uid() is null or coalesce((auth.jwt()->>'is_anonymous')::boolean, false) then
    raise exception 'authentication required';
  end if;
  select * into c from public.courses where id = target and published;
  if not found then raise exception 'course not available'; end if;
  if c.price > 0 and char_length(trim(coalesce(reference,''))) < 3 then
    raise exception 'payment reference required';
  end if;
  select email, raw_user_meta_data->>'full_name' as name into u from auth.users where id = auth.uid();
  new_status := case when c.price = 0 then 'approved' else 'pending' end;
  insert into public.enrollments(course_id,user_id,status,payment_reference,student_name,student_email,amount,currency)
  values (c.id, auth.uid(), new_status, left(trim(coalesce(reference,'')),120), coalesce(u.name,''), coalesce(u.email,''), c.price, c.currency)
  on conflict (course_id,user_id) do update
    set status = excluded.status, payment_reference = excluded.payment_reference,
        amount = excluded.amount, currency = excluded.currency, created_at = now(), reviewed_at = null, reviewed_by = null
    where public.enrollments.status <> 'approved';
  return new_status;
end $$;

-- Programa visível antes de pagar: só títulos e datas, sem ligações.
create or replace function public.course_outline(target uuid)
returns table(id uuid, "position" int, title text, live_at timestamptz, is_preview boolean)
language sql stable security definer set search_path = '' as $$
  select l.id, l.position, l.title, l.live_at, l.is_preview
  from public.lessons l join public.courses c on c.id = l.course_id
  where c.id = target and (c.published or public.can_teach(c.id))
  order by l.position, l.title;
$$;

create or replace function public.set_course_instructor(target uuid, instructor_email text)
returns void language plpgsql security definer set search_path = '' as $$
declare found_id uuid;
begin
  if not public.is_platform_admin() then raise exception 'forbidden'; end if;
  if trim(coalesce(instructor_email,'')) = '' then
    update public.courses set instructor_id = null where id = target; return;
  end if;
  select id into found_id from auth.users where lower(email) = lower(trim(instructor_email)) limit 1;
  if found_id is null then raise exception 'user not found'; end if;
  update public.courses set instructor_id = found_id where id = target;
end $$;

-- Permissões das funções
revoke all on function public.keep_site_history() from public, anon, authenticated;
revoke all on function public.request_enrollment(uuid,text), public.set_course_instructor(uuid,text) from public, anon;
grant execute on function public.request_enrollment(uuid,text), public.set_course_instructor(uuid,text) to authenticated;
revoke all on function public.is_platform_admin(), public.can_teach(uuid), public.is_enrolled(uuid), public.course_outline(uuid) from public;
grant execute on function public.is_platform_admin(), public.can_teach(uuid), public.is_enrolled(uuid), public.course_outline(uuid) to anon, authenticated;

-- ---------- Imagens do site ----------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('site-media','site-media', true, 3145728, array['image/png','image/jpeg','image/webp'])
on conflict (id) do nothing;
create policy site_media_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'site-media' and public.is_platform_admin());
create policy site_media_delete on storage.objects for delete to authenticated
  using (bucket_id = 'site-media' and public.is_platform_admin());

commit;
