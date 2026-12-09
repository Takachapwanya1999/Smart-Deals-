create view public.operations_clients with (security_invoker=true) as
 with grouped as (
  select lower(email) as client_email,count(*) as requests
  from public.enquiries where public.operates('general') group by lower(email)
 )
 select g.client_email as email,g.requests,latest.full_name,latest.id as latest_id,latest.reference as latest_reference,latest.created_at as last_request
 from grouped g
 cross join lateral (
  select id,full_name,reference,created_at from public.enquiries where lower(email)=g.client_email order by created_at desc,id desc limit 1
 ) latest;
create index enquiries_email_recent on public.enquiries(lower(email),created_at desc);
grant select on public.operations_clients to authenticated;

