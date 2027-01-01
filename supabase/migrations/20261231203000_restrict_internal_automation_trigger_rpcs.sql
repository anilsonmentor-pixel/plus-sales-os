-- Trigger entry points are invoked by PostgreSQL triggers, not by PostgREST clients.
-- Revoke direct RPC execution while preserving the triggers that call these functions.
revoke all on function public.trigger_contact_created_automation() from public, anon, authenticated;
revoke all on function public.trigger_conversation_created_automation() from public, anon, authenticated;
revoke all on function public.trigger_deal_stage_automation() from public, anon, authenticated;
