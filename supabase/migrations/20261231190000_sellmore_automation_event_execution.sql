-- Execute enabled workspace automation rules when supported business events occur.
create or replace function public.run_workspace_automation_event(
  p_organization_id uuid, p_trigger_event text, p_entity_id uuid, p_contact_id uuid, p_subject text
) returns void language plpgsql security definer set search_path = public, pg_temp as $$
declare rule_row public.automation_rules%rowtype; run_detail jsonb; tag_id uuid; assigned_member uuid; action_value text;
begin
  for rule_row in select * from public.automation_rules where organization_id=p_organization_id and trigger_event=p_trigger_event and is_enabled=true loop
    run_detail:=jsonb_build_object('entity_id',p_entity_id,'contact_id',p_contact_id,'subject',left(coalesce(p_subject,''),180));
    action_value:=nullif(btrim(rule_row.action_config->>'value'),'');
    begin
      if rule_row.action_type='create_task' then
        insert into public.tasks(organization_id,title,description,created_by)
        values(p_organization_id,coalesce(action_value,'Seguimento: '||coalesce(p_subject,'novo registo')),'Criada automaticamente pela regra "'||rule_row.name||'". Evento: '||p_trigger_event,rule_row.created_by);
        run_detail:=run_detail||jsonb_build_object('action','task_created');
      elsif rule_row.action_type='notify_members' then
        insert into public.workspace_notifications(organization_id,user_id,notification_type,title,body,href)
        select p_organization_id,om.user_id,'automation','Automação: '||rule_row.name,left(coalesce(p_subject,'Foi registada uma actualização.'),180),
          case when p_trigger_event='conversation_created' then '/workspace/inbox' when p_trigger_event='contact_created' then '/crm' else '/workspace/automation' end
        from public.organization_members om where om.organization_id=p_organization_id;
        run_detail:=run_detail||jsonb_build_object('action','members_notified');
      elsif rule_row.action_type='add_tag' then
        if p_contact_id is null or action_value is null then raise exception 'Esta regra exige um contacto e o nome ou ID de uma etiqueta.'; end if;
        select id into tag_id from public.crm_tags where organization_id=p_organization_id and (id::text=action_value or lower(name)=lower(action_value)) limit 1;
        if tag_id is null then raise exception 'A etiqueta configurada não existe nesta organização.'; end if;
        insert into public.contact_tags(organization_id,contact_id,tag_id) values(p_organization_id,p_contact_id,tag_id) on conflict(contact_id,tag_id) do nothing;
        run_detail:=run_detail||jsonb_build_object('action','tag_added','tag_id',tag_id);
      elsif rule_row.action_type='assign_member' then
        if p_trigger_event<>'conversation_created' or action_value is null then raise exception 'Atribuição automática está disponível para novas conversas e requer o ID de um membro.'; end if;
        begin assigned_member:=action_value::uuid; exception when invalid_text_representation then raise exception 'O valor da atribuição deve ser o ID de utilizador de um membro da organização.'; end;
        if not exists(select 1 from public.organization_members where organization_id=p_organization_id and user_id=assigned_member) then raise exception 'O utilizador indicado não pertence a esta organização.'; end if;
        update public.conversations set assigned_to=assigned_member where id=p_entity_id and organization_id=p_organization_id;
        run_detail:=run_detail||jsonb_build_object('action','member_assigned','user_id',assigned_member);
      else raise exception 'Tipo de acção não suportado.';
      end if;
      insert into public.automation_runs(organization_id,rule_id,trigger_event,status,detail,started_at,finished_at)
      values(p_organization_id,rule_row.id,p_trigger_event,'succeeded',run_detail,now(),now());
    exception when others then
      insert into public.automation_runs(organization_id,rule_id,trigger_event,status,detail,started_at,finished_at)
      values(p_organization_id,rule_row.id,p_trigger_event,'failed',run_detail||jsonb_build_object('error',left(sqlerrm,500)),now(),now());
    end;
  end loop;
end; $$;
revoke all on function public.run_workspace_automation_event(uuid,text,uuid,uuid,text) from public,anon,authenticated;
create or replace function public.trigger_contact_created_automation() returns trigger language plpgsql security definer set search_path=public,pg_temp as $$
begin perform public.run_workspace_automation_event(new.organization_id,'contact_created',new.id,new.id,trim(concat_ws(' ',new.first_name,new.last_name))); return new; end; $$;
create or replace function public.trigger_conversation_created_automation() returns trigger language plpgsql security definer set search_path=public,pg_temp as $$
begin perform public.run_workspace_automation_event(new.organization_id,'conversation_created',new.id,new.contact_id,new.subject); return new; end; $$;
create or replace function public.trigger_deal_stage_automation() returns trigger language plpgsql security definer set search_path=public,pg_temp as $$
begin if old.stage is distinct from new.stage then perform public.run_workspace_automation_event(new.organization_id,'deal_stage_changed',new.id,new.contact_id,new.title||' · '||old.stage||' → '||new.stage); end if; return new; end; $$;
drop trigger if exists contacts_created_workspace_automation on public.contacts;
create trigger contacts_created_workspace_automation after insert on public.contacts for each row execute function public.trigger_contact_created_automation();
drop trigger if exists conversations_created_workspace_automation on public.conversations;
create trigger conversations_created_workspace_automation after insert on public.conversations for each row execute function public.trigger_conversation_created_automation();
drop trigger if exists deals_stage_workspace_automation on public.deals;
create trigger deals_stage_workspace_automation after update of stage on public.deals for each row execute function public.trigger_deal_stage_automation();
