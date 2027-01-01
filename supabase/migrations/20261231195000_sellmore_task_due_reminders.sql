create extension if not exists pg_cron with schema pg_catalog;
grant usage on schema cron to postgres;
grant all privileges on all tables in schema cron to postgres;

alter table public.tasks add column if not exists due_reminder_sent_at timestamptz;
create index if not exists tasks_due_reminder_idx on public.tasks(due_at,status) where due_at is not null and due_reminder_sent_at is null;

create or replace function public.notify_due_tasks()
returns integer
language plpgsql
security definer
set search_path to ''
as $function$
declare
  inserted_count integer := 0;
begin
  with due_tasks as (
    update public.tasks t
    set due_reminder_sent_at = now()
    where t.due_at is not null
      and t.due_at > now()
      and t.due_at <= now() + interval '24 hours'
      and t.status not in ('done','cancelled')
      and t.due_reminder_sent_at is null
      and coalesce(t.assigned_to,t.created_by) is not null
    returning t.organization_id,t.id,t.title,t.due_at,coalesce(t.assigned_to,t.created_by) as recipient_id
  ),
  inserted as (
    insert into public.workspace_notifications
      (organization_id,user_id,notification_type,title,body,href)
    select
      d.organization_id,
      d.recipient_id,
      'task_due',
      'Prazo de tarefa próximo',
      'A tarefa "' || left(d.title,140) || '" vence nas próximas 24 horas.',
      '/crm'
    from due_tasks d
    returning id
  )
  select count(*)::integer into inserted_count from inserted;
  return inserted_count;
end;
$function$;
revoke all on function public.notify_due_tasks() from public, anon, authenticated;
grant execute on function public.notify_due_tasks() to postgres;

select cron.schedule(
  'sellmore-task-due-reminders',
  '*/15 * * * *',
  'select public.notify_due_tasks();'
);