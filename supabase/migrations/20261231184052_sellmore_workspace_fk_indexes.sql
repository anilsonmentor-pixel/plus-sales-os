-- Cover tenant and relationship foreign keys with indexes used by joins and deletes.
create index if not exists automation_rules_org_idx on public.automation_rules(organization_id);
create index if not exists automation_runs_rule_org_idx on public.automation_runs(rule_id,organization_id);
create index if not exists contact_activities_contact_org_fk_idx on public.contact_activities(contact_id,organization_id);
create index if not exists contact_tags_org_fk_idx on public.contact_tags(organization_id);
create index if not exists conversation_messages_conversation_org_fk_idx on public.conversation_messages(conversation_id,organization_id);
create index if not exists feed_comments_org_fk_idx on public.feed_comments(organization_id);
create index if not exists feed_mentions_member_fk_idx on public.feed_mentions(organization_id,mentioned_user_id);
create index if not exists feed_mentions_org_fk_idx on public.feed_mentions(organization_id);
create index if not exists feed_posts_task_org_fk_idx on public.feed_posts(task_id,organization_id);
create index if not exists feed_reactions_org_fk_idx on public.feed_reactions(organization_id);
create index if not exists feed_reactions_user_fk_idx on public.feed_reactions(user_id);
create index if not exists marketing_comments_org_fk_idx on public.marketing_comments(organization_id);
create index if not exists marketing_metrics_org_fk_idx on public.marketing_post_metrics(organization_id);
create index if not exists saved_reports_org_fk_idx on public.saved_reports(organization_id);
create index if not exists workspace_notifications_member_fk_idx on public.workspace_notifications(organization_id,user_id);
create index if not exists workspace_notifications_user_fk_idx on public.workspace_notifications(user_id);
