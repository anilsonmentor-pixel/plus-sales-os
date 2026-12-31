create or replace function public.reset_task_due_reminder()
returns trigger
language plpgsql
set search_path to ''
as $function$
begin
  if new.due_at is distinct from old.due_at then
    new.due_reminder_sent_at := null;
  end if;
  return new;
end;
$function$;
drop trigger if exists trg_reset_task_due_reminder on public.tasks;
create trigger trg_reset_task_due_reminder
before update of due_at on public.tasks
for each row execute function public.reset_task_due_reminder();