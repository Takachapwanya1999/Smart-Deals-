create table public.assignments(
 enquiry_id uuid primary key references public.enquiries on delete cascade,
 staff_id uuid not null references public.staff(user_id) on delete cascade,
 assigned_by uuid not null references auth.users,
 assigned_at timestamptz not null default now()
);
alter table public.assignments enable row level security;
revoke all on public.assignments from anon,authenticated;
grant select on public.assignments to authenticated;
create policy assignment_read on public.assignments for select to authenticated
 using(public.operates_enquiry(enquiry_id) or staff_id=auth.uid());
create trigger assignment_audit after insert or update or delete on public.assignments
 for each row execute function public.audit_change();
create function public.assign_consultant(request_id uuid, consultant_id uuid) returns boolean
language plpgsql security definer set search_path='' as $$
declare request_division text; consultant_role public.staff_role;
begin
 if not public.operates('general') then return false; end if;
 select division into request_division from public.enquiries where id=request_id;
 if not found then return false; end if;
 if consultant_id is null then
  delete from public.assignments where enquiry_id=request_id;
  return true;
 end if;
 select role into consultant_role from public.staff where user_id=consultant_id;
 if not found or not (
  consultant_role in ('super_admin','administrator') or
  consultant_role::text=case request_division when 'immigration' then 'immigration_consultant' when 'travel' then 'travel_consultant' when 'vehicles' then 'vehicle_consultant' when 'logistics' then 'logistics_officer' when 'trade' then 'trade_consultant' else '' end
 ) then return false; end if;
 insert into public.assignments(enquiry_id,staff_id,assigned_by) values(request_id,consultant_id,auth.uid())
 on conflict(enquiry_id) do update set staff_id=excluded.staff_id,assigned_by=excluded.assigned_by,assigned_at=now();
 return true;
end $$;
revoke all on function public.assign_consultant(uuid,uuid) from public,anon;
grant execute on function public.assign_consultant(uuid,uuid) to authenticated;

