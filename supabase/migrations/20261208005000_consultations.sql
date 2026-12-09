create table public.consultations(
 id uuid primary key default gen_random_uuid(),
 enquiry_id uuid not null references public.enquiries on delete cascade,
 starts_at timestamptz not null,
 created_by uuid not null default auth.uid() references auth.users,
 status text not null default 'offered' check(status in ('offered','confirmed','withdrawn')),
 created_at timestamptz not null default now()
);
create index consultations_enquiry on public.consultations(enquiry_id,starts_at);
create unique index consultations_single_confirmation on public.consultations(enquiry_id) where status='confirmed';
create unique index consultations_staff_slot on public.consultations(created_by,starts_at) where status in ('offered','confirmed');
alter table public.consultations enable row level security;
revoke all on public.consultations from anon,authenticated;
grant select on public.consultations to authenticated;
create policy consultation_read on public.consultations for select to authenticated
 using(public.owns_enquiry(enquiry_id) or public.operates_enquiry(enquiry_id));
create trigger consultation_audit after insert or update or delete on public.consultations
 for each row execute function public.audit_change();
create function public.offer_consultation(request_id uuid,starts timestamptz) returns boolean
language plpgsql security definer set search_path='' as $$
begin
 if not public.operates_enquiry(request_id) or starts<=now() or starts>now()+interval '1 year' then return false; end if;
 perform 1 from public.enquiries where id=request_id for update;
 if exists(select from public.consultations where enquiry_id=request_id and status='confirmed') then return false; end if;
 insert into public.consultations(enquiry_id,starts_at) values(request_id,starts) on conflict do nothing;
 return found;
end $$;
create function public.respond_consultation(slot_id uuid,decision text) returns boolean
language plpgsql security definer set search_path='' as $$
declare request_id uuid;
begin
 select enquiry_id into request_id from public.consultations where id=slot_id;
 if not found then return false; end if;
 perform 1 from public.enquiries where id=request_id for update;
 if decision='withdraw' and public.operates_enquiry(request_id) then
  update public.consultations set status='withdrawn' where id=slot_id and status='offered';
  return found;
 end if;
 if decision is distinct from 'confirm' or not public.owns_enquiry(request_id) or exists(select from public.consultations where enquiry_id=request_id and status='confirmed') then return false; end if;
 update public.consultations set status='confirmed' where id=slot_id and status='offered' and starts_at>now();
 if not found then return false; end if;
 update public.consultations set status='withdrawn' where enquiry_id=request_id and status='offered';
 insert into public.updates(enquiry_id,stage,note) values(request_id,'Booking Confirmed','Consultation confirmed. See the consultation section for your appointment time.');
 return true;
end $$;
revoke all on function public.offer_consultation(uuid,timestamptz),public.respond_consultation(uuid,text) from public,anon;
grant execute on function public.offer_consultation(uuid,timestamptz),public.respond_consultation(uuid,text) to authenticated;

