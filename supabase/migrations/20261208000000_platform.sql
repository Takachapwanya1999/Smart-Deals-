create type public.staff_role as enum ('super_admin','administrator','immigration_consultant','travel_consultant','vehicle_consultant','logistics_officer','trade_consultant','finance_officer');
create table public.staff(user_id uuid primary key references auth.users on delete cascade, role public.staff_role not null);
create table public.profiles(user_id uuid primary key references auth.users on delete cascade, full_name text not null, phone text not null default '');
create table public.enquiries(
 id uuid primary key default gen_random_uuid(), reference text unique not null default ('SDG-'||upper(substr(replace(gen_random_uuid()::text,'-',''),9))),
 user_id uuid references auth.users on delete set null, division text not null check (division in ('immigration','travel','vehicles','logistics','trade','general')),
 full_name text not null, email text not null, phone text not null, country text not null, contact_method text not null,
 details jsonb not null default '{}', notes text not null default '', consent_at timestamptz not null default now(), created_at timestamptz not null default now()
);
create index enquiries_owner on public.enquiries(user_id,created_at desc);
create index enquiries_division on public.enquiries(division,created_at desc);
create table public.updates(id bigint generated always as identity primary key, enquiry_id uuid not null references public.enquiries on delete cascade,
 stage text not null check(stage in ('Request Received','Quotation Issued','Booking Confirmed','Cargo Collected','In Transit','Customs Clearance','Out for Delivery','Delivered','Documents Requested','Documents Received','Application Submitted','Decision Received','Completed')),
 note text not null default '', author uuid default auth.uid(), created_at timestamptz not null default now());
create index updates_enquiry on public.updates(enquiry_id,created_at desc);
create table public.messages(id bigint generated always as identity primary key, enquiry_id uuid not null references public.enquiries on delete cascade, body text not null check(length(body) between 1 and 3000), author uuid not null default auth.uid(), created_at timestamptz not null default now());
create index messages_enquiry on public.messages(enquiry_id,created_at);
create table public.vehicles(id uuid primary key default gen_random_uuid(), make text not null, model text not null, year integer not null check(year between 1886 and 2100), mileage integer not null check(mileage>=0), fuel text not null, transmission text not null, condition text not null, origin text not null, price numeric(14,2) not null check(price>=0), currency text not null default 'ZAR' check(currency ~ '^[A-Z]{3}$'), availability text not null check(availability in ('Available','Reserved','Sold')), specifications text not null default '', images text[] not null default '{}', published boolean not null default false, created_at timestamptz not null default now());
create index vehicles_public on public.vehicles(published,make,model,year);
create table public.billing(id uuid primary key default gen_random_uuid(), enquiry_id uuid not null references public.enquiries on delete restrict, kind text not null check(kind in ('quotation','invoice')), status text not null default 'draft' check(status in ('draft','issued','accepted','declined','paid','void')), currency text not null default 'ZAR' check(currency ~ '^[A-Z]{3}$'), lines jsonb not null, total_cents bigint not null check(total_cents>=0), discount_cents bigint not null default 0 check(discount_cents>=0), created_at timestamptz not null default now());
create index billing_enquiry on public.billing(enquiry_id,created_at desc);
create table public.payments(id uuid primary key default gen_random_uuid(), invoice_id uuid not null references public.billing on delete restrict, cents bigint not null check(cents>0), reference text not null, created_at timestamptz not null default now(), unique(invoice_id,reference));
create table public.documents(id uuid primary key default gen_random_uuid(), enquiry_id uuid not null references public.enquiries on delete cascade, path text unique not null, filename text not null, mime text not null, uploader uuid not null, state text not null default 'pending' check(state in ('pending','clean','rejected')), created_at timestamptz not null default now());
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values('client-documents','client-documents',false,10485760,array['application/pdf','image/jpeg','image/png']);
create table public.settings(key text primary key check(key in ('email','whatsapp','phone','hours','address','map','linkedin','facebook')), value text not null);
create table public.content(slug text primary key check(slug ~ '^[a-z0-9-]+$'), title text not null, body text not null, published boolean not null default false, updated_at timestamptz not null default now());
create table public.audit(id bigint generated always as identity primary key, actor uuid, relation text not null, operation text not null, record_key text, occurred_at timestamptz not null default now());
create table public.intake_limits(key text not null, window_at timestamptz not null, attempts integer not null, primary key(key,window_at));
create table public.email_jobs(id uuid primary key default gen_random_uuid(), enquiry_id uuid not null references public.enquiries on delete cascade, audience text not null check(audience in ('client','staff')), delivered_at timestamptz, unique(enquiry_id,audience));
create function public.role_is(roles public.staff_role[]) returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from public.staff where user_id=auth.uid() and role=any(roles))
$$;
create function public.operates(d text) returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from public.staff where user_id=auth.uid() and (role in ('super_admin','administrator') or
 role::text=case d when 'immigration' then 'immigration_consultant' when 'travel' then 'travel_consultant' when 'vehicles' then 'vehicle_consultant' when 'logistics' then 'logistics_officer' when 'trade' then 'trade_consultant' end))
$$;
create function public.owns_enquiry(e uuid) returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from public.enquiries where id=e and user_id=auth.uid())
$$;
create function public.operates_enquiry(e uuid) returns boolean language sql stable security definer set search_path='' as $$
 select coalesce((select public.operates(division) from public.enquiries where id=e),false)
$$;
create function public.is_finance() returns boolean language sql stable security definer set search_path='' as $$
 select public.role_is(array['super_admin','administrator','finance_officer']::public.staff_role[])
$$;
alter table public.staff enable row level security;
alter table public.profiles enable row level security;
alter table public.enquiries enable row level security;
alter table public.updates enable row level security;
alter table public.messages enable row level security;
alter table public.vehicles enable row level security;
alter table public.billing enable row level security;
alter table public.payments enable row level security;
alter table public.documents enable row level security;
alter table public.settings enable row level security;
alter table public.content enable row level security;
alter table public.audit enable row level security;
alter table public.intake_limits enable row level security;
alter table public.email_jobs enable row level security;
revoke all on public.staff,public.profiles,public.enquiries,public.updates,public.messages,public.vehicles,public.billing,public.payments,public.documents,public.settings,public.content,public.audit,public.intake_limits,public.email_jobs from anon,authenticated;
grant select on public.vehicles,public.settings,public.content to anon;
grant select on public.staff,public.profiles,public.enquiries,public.updates,public.messages,public.vehicles,public.billing,public.payments,public.documents,public.settings,public.content,public.audit to authenticated;
grant insert,update on public.profiles,public.vehicles,public.settings,public.content to authenticated;
grant delete on public.vehicles,public.staff to authenticated;
grant insert,update on public.staff to authenticated;
grant insert on public.updates,public.messages,public.billing,public.payments to authenticated;
grant update(status) on public.billing to authenticated;
create policy staff_read on public.staff for select to authenticated using(user_id=auth.uid() or public.role_is(array['super_admin']::public.staff_role[]));
create policy staff_manage on public.staff for all to authenticated using(public.role_is(array['super_admin']::public.staff_role[]) and user_id<>auth.uid()) with check(public.role_is(array['super_admin']::public.staff_role[]) and user_id<>auth.uid());
create policy profile_own on public.profiles for all to authenticated using(user_id=auth.uid()) with check(user_id=auth.uid());
create policy enquiry_read on public.enquiries for select to authenticated using(user_id=auth.uid() or public.operates(division) or public.is_finance());
create policy update_read on public.updates for select to authenticated using(public.owns_enquiry(enquiry_id) or public.operates_enquiry(enquiry_id));
create policy update_write on public.updates for insert to authenticated with check(public.operates_enquiry(enquiry_id) and author=auth.uid());
create policy message_read on public.messages for select to authenticated using(public.owns_enquiry(enquiry_id) or public.operates_enquiry(enquiry_id));
create policy message_write on public.messages for insert to authenticated with check((public.owns_enquiry(enquiry_id) or public.operates_enquiry(enquiry_id)) and author=auth.uid());
create policy vehicle_public on public.vehicles for select using(published);
create policy vehicle_staff on public.vehicles for all to authenticated using(public.operates('vehicles')) with check(public.operates('vehicles'));
create policy billing_read on public.billing for select to authenticated using(public.is_finance() or public.operates_enquiry(enquiry_id) or (status not in ('draft','void') and public.owns_enquiry(enquiry_id)));
create policy billing_write on public.billing for insert to authenticated with check(public.is_finance());
create policy billing_change on public.billing for update to authenticated using(public.is_finance()) with check(public.is_finance());
create policy payment_read on public.payments for select to authenticated using(public.is_finance() or exists(select 1 from public.billing b where b.id=invoice_id and b.status in ('issued','paid') and public.owns_enquiry(b.enquiry_id)));
create policy payment_write on public.payments for insert to authenticated with check(public.is_finance() and exists(select 1 from public.billing b where b.id=invoice_id and b.kind='invoice' and b.status in ('issued','paid')));
create policy document_read on public.documents for select to authenticated using(public.owns_enquiry(enquiry_id) or public.operates_enquiry(enquiry_id));
create policy settings_read on public.settings for select using(true);
create policy settings_write on public.settings for all to authenticated using(public.operates('general')) with check(public.operates('general'));
create policy content_read on public.content for select using(published);
create policy content_write on public.content for all to authenticated using(public.operates('general')) with check(public.operates('general'));
create policy audit_admin on public.audit for select to authenticated using(public.role_is(array['super_admin','administrator']::public.staff_role[]));
create function public.audit_change() returns trigger language plpgsql security definer set search_path='' as $$
declare row_data jsonb;
begin
 row_data := case when tg_op='DELETE' then to_jsonb(old) else to_jsonb(new) end;
 insert into public.audit(actor,relation,operation,record_key) values(auth.uid(),tg_table_name,tg_op,coalesce(row_data->>'id',row_data->>'user_id',row_data->>'slug',row_data->>'key'));
 return null;
end $$;
do $$ declare tab text; begin
 foreach tab in array array['staff','enquiries','updates','messages','vehicles','billing','payments','documents','settings','content'] loop
 execute format('create trigger audit_change after insert or update or delete on public.%I for each row execute function public.audit_change()',tab);
 end loop;
end $$;
create function public.submit_enquiry(payload jsonb, fingerprint text) returns table(id uuid,reference text)
language plpgsql security definer set search_path='' as $$
declare count_in_window integer; new_id uuid; new_ref text;
begin
 insert into public.intake_limits as limits(key,window_at,attempts) values(fingerprint,date_trunc('hour',now()),1)
 on conflict(key,window_at) do update set attempts=least(limits.attempts+1,6)
 returning attempts into count_in_window;
 if count_in_window>5 then return; end if;
 insert into public.enquiries(user_id,division,full_name,email,phone,country,contact_method,details,notes)
 values((payload->>'userId')::uuid,payload->>'division',payload->>'fullName',payload->>'email',payload->>'phone',payload->>'country',payload->>'method',payload->'details',payload->>'notes')
 returning enquiries.id,enquiries.reference into new_id,new_ref;
 insert into public.updates(enquiry_id,stage) values(new_id,'Request Received');
 insert into public.email_jobs(enquiry_id,audience) values(new_id,'client'),(new_id,'staff');
 return query select new_id,new_ref;
end $$;
revoke all on function public.submit_enquiry(jsonb,text) from public,anon,authenticated;
grant execute on function public.submit_enquiry(jsonb,text) to service_role;
create function public.claim_enquiry(ref text) returns boolean language plpgsql security definer set search_path='' as $$
begin
 update public.enquiries e set user_id=auth.uid() where e.reference=upper(trim(ref)) and e.user_id is null
 and exists(select 1 from auth.users u where u.id=auth.uid() and u.email_confirmed_at is not null and lower(u.email)=lower(e.email));
 return found;
end $$;
create function public.decide_quote(quote_id uuid, decision text) returns boolean language plpgsql security definer set search_path='' as $$
begin
 if decision not in ('accepted','declined') then return false; end if;
 update public.billing set status=decision where id=quote_id and kind='quotation' and status='issued' and public.owns_enquiry(enquiry_id);
 return found;
end $$;
revoke all on function public.claim_enquiry(text),public.decide_quote(uuid,text) from public,anon;
grant execute on function public.claim_enquiry(text),public.decide_quote(uuid,text) to authenticated;

