create or replace function public.resolve_api_key_context(p_key_hash text)
returns table (
  organization_id uuid,
  key_id uuid,
  creator_id uuid,
  creator_role text,
  scopes text[]
)
language plpgsql
security definer
set search_path to ''
as $function$
begin
  return query
  update public.api_keys k
  set last_used_at = now()
  from public.organization_members m
  where k.key_hash = p_key_hash
    and k.revoked_at is null
    and (k.expires_at is null or k.expires_at > now())
    and m.organization_id = k.organization_id
    and m.user_id = k.created_by
  returning k.organization_id, k.id, k.created_by, m.role, k.scopes;
end;
$function$;
revoke all on function public.resolve_api_key_context(text) from public;
grant execute on function public.resolve_api_key_context(text) to anon, authenticated;