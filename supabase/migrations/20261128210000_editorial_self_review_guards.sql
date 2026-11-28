-- Enforce separation of duties for Team and Calendar review transitions.
-- Guard at the database layer, independently of RPC/service entry points.

create or replace function private.prevent_editorial_self_review()
returns trigger
language plpgsql
security definer
set search_path = ''
as $function$
begin
  if new.editorial_status in ('approved','rejected')
    and old.editorial_status = 'in-review'
    and old.created_by is not null
    and old.created_by = auth.uid()
  then
    raise exception 'separation_of_duties' using errcode = '42501';
  end if;
  return new;
end;
$function$;

revoke all on function private.prevent_editorial_self_review() from public, anon, authenticated;

drop trigger if exists teams_prevent_self_review on public.teams;
create trigger teams_prevent_self_review
before update of editorial_status on public.teams
for each row execute function private.prevent_editorial_self_review();

drop trigger if exists events_prevent_self_review on public.events;
create trigger events_prevent_self_review
before update of editorial_status on public.events
for each row execute function private.prevent_editorial_self_review();
