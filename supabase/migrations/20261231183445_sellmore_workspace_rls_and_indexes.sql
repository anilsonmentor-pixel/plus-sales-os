-- RLS and supporting indexes for the new workspace tables.
do $$
declare t text;
begin
 foreach t in array array['companies','crm_tags','contact_tags','contact_activities','feed_posts','feed_comments','feed_reactions','feed_mentions','conversations','conversation_messages','marketing_assets','marketing_post_metrics','marketing_comments','automation_rules','automation_runs','saved_reports','workspace_notifications'] loop
  execute format('alter table public.%I enable row level security',t);
  execute format('revoke all on public.%I from anon, public',t);
  execute format('grant select,insert,update,delete on public.%I to authenticated',t);
  execute format('drop policy if exists %I on public.%I',t||'_org_members',t);
  execute format('create policy %I on public.%I for all to authenticated using (((select (auth.jwt()->>''is_anonymous'')::boolean) is false) and public.is_org_member(organization_id)) with check (((select (auth.jwt()->>''is_anonymous'')::boolean) is false) and public.is_org_member(organization_id))',t||'_org_members',t);
 end loop;
 foreach t in array array['api_keys','webhooks','webhook_deliveries'] loop
  execute format('alter table public.%I enable row level security',t);
  execute format('revoke all on public.%I from anon, public',t);
  execute format('grant select,insert,update,delete on public.%I to authenticated',t);
  execute format('drop policy if exists %I on public.%I',t||'_org_admins',t);
  execute format('create policy %I on public.%I for all to authenticated using (((select (auth.jwt()->>''is_anonymous'')::boolean) is false) and public.is_org_admin(organization_id)) with check (((select (auth.jwt()->>''is_anonymous'')::boolean) is false) and public.is_org_admin(organization_id))',t||'_org_admins',t);
 end loop;
end $$;
create index if not exists companies_created_by_idx on public.companies(created_by);
create index if not exists crm_tags_org_idx on public.crm_tags(organization_id);
create index if not exists contact_tags_contact_org_idx on public.contact_tags(contact_id,organization_id);
create index if not exists contact_tags_tag_org_idx on public.contact_tags(tag_id,organization_id);
create index if not exists contact_activities_created_by_idx on public.contact_activities(created_by);
create index if not exists feed_posts_project_org_idx on public.feed_posts(project_id,organization_id);
create index if not exists feed_posts_task_idx on public.feed_posts(task_id);
create index if not exists feed_posts_created_by_idx on public.feed_posts(created_by);
create index if not exists feed_comments_post_org_idx on public.feed_comments(post_id,organization_id);
create index if not exists feed_comments_created_by_idx on public.feed_comments(created_by);
create index if not exists feed_reactions_post_org_idx on public.feed_reactions(post_id,organization_id);
create index if not exists feed_mentions_post_org_idx on public.feed_mentions(post_id,organization_id);
create index if not exists feed_mentions_user_idx on public.feed_mentions(mentioned_user_id);
create index if not exists conversations_contact_org_idx on public.conversations(contact_id,organization_id);
create index if not exists conversations_assigned_to_idx on public.conversations(assigned_to);
create index if not exists conversations_created_by_idx on public.conversations(created_by);
create index if not exists conversation_messages_sender_idx on public.conversation_messages(sender_id);
create index if not exists marketing_assets_created_by_idx on public.marketing_assets(created_by);
create index if not exists marketing_metrics_post_org_idx on public.marketing_post_metrics(post_id,organization_id);
create index if not exists marketing_metrics_created_by_idx on public.marketing_post_metrics(created_by);
create index if not exists marketing_comments_post_org_idx on public.marketing_comments(post_id,organization_id);
create index if not exists automation_rules_created_by_idx on public.automation_rules(created_by);
create index if not exists automation_runs_rule_idx on public.automation_runs(rule_id);
create index if not exists automation_runs_org_idx on public.automation_runs(organization_id);
create index if not exists api_keys_org_idx on public.api_keys(organization_id);
create index if not exists api_keys_created_by_idx on public.api_keys(created_by);
create index if not exists webhooks_org_idx on public.webhooks(organization_id);
create index if not exists webhooks_created_by_idx on public.webhooks(created_by);
create index if not exists webhook_deliveries_webhook_idx on public.webhook_deliveries(webhook_id);
create index if not exists webhook_deliveries_org_idx on public.webhook_deliveries(organization_id);
create index if not exists saved_reports_created_by_idx on public.saved_reports(created_by);
grant select,insert,update,delete on public.contacts to authenticated;
