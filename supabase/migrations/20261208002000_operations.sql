create view public.operations_enquiries with (security_invoker=true) as
 select e.id,e.reference,e.division,e.full_name,e.user_id,e.created_at,
 latest.stage from public.enquiries e
 left join lateral(select stage from public.updates where enquiry_id=e.id order by created_at desc,id desc limit 1) latest on true
 where public.operates(e.division) or public.is_finance();
grant select on public.operations_enquiries to authenticated;
create function public.operations_metrics() returns jsonb language sql stable security invoker set search_path='' as $$
 select jsonb_build_object(
 'clients',count(distinct user_id),
 'new_enquiries',count(*) filter(where stage='Request Received'),
 'active_cases',count(*) filter(where division='immigration' and stage not in('Decision Received','Completed')),
 'pending_quotations',(select count(*) from public.billing where kind='quotation' and status in ('draft','issued')),
 'confirmed_bookings',count(*) filter(where stage='Booking Confirmed'),
 'active_shipments',count(*) filter(where division='logistics' and stage in('Cargo Collected','In Transit','Customs Clearance','Out for Delivery')),
 'vehicle_inventory',(select count(*) from public.vehicles where public.operates('vehicles')),
 'outstanding_invoices',(select count(*) from public.billing where kind='invoice' and status='issued'),
 'completed_services',count(*) filter(where stage in('Delivered','Completed','Decision Received')))
 from public.operations_enquiries
$$;
revoke all on function public.operations_metrics() from public,anon;
grant execute on function public.operations_metrics() to authenticated;

