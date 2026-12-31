drop policy if exists conversation_tags_insert on public.conversation_tags;
create policy conversation_tags_insert on public.conversation_tags for insert to authenticated
with check (
  public.is_org_member(conversation_tags.organization_id)
  and exists (
    select 1 from public.conversations c
    where c.id=conversation_tags.conversation_id
      and c.organization_id=conversation_tags.organization_id
  )
  and exists (
    select 1 from public.crm_tags t
    where t.id=conversation_tags.tag_id
      and t.organization_id=conversation_tags.organization_id
  )
);