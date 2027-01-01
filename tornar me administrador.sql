-- Corre DEPOIS do script principal. Troca o email pelo da tua conta.
insert into public.platform_admins (user_id)
select id from auth.users where lower(email) = lower('O-TEU-EMAIL@exemplo.com')
on conflict do nothing;
-- Deve devolver 1 linha:
select u.email from public.platform_admins a join auth.users u on u.id = a.user_id;
