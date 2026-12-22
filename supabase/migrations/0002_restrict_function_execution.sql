-- Restrict SECURITY DEFINER RPCs to authenticated users only.
-- The authorization helpers remain executable by authenticated users because RLS policies call them.
revoke all on function public.create_workspace(text, text) from public, anon;
revoke all on function public.is_org_member(uuid) from public, anon;
revoke all on function public.is_org_admin(uuid) from public, anon;

grant execute on function public.create_workspace(text, text) to authenticated;
grant execute on function public.is_org_member(uuid) to authenticated;
grant execute on function public.is_org_admin(uuid) to authenticated;
