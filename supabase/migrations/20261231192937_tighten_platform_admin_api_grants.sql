revoke all on function public.is_platform_admin() from public, anon;
grant execute on function public.is_platform_admin() to authenticated;
revoke all on public.platform_admins from anon;
revoke all on public.platform_admin_invitations from anon;
