revoke insert on public.payments from authenticated;
revoke update(status) on public.billing from authenticated;
alter table public.billing add column issued_at timestamptz;
create function public.issue_billing(billing_id uuid) returns boolean language plpgsql security definer set search_path='' as $$
begin
 if not public.is_finance() then return false; end if;
 update public.billing set status='issued',issued_at=now() where id=billing_id and status='draft';
 return found;
end $$;
create function public.void_billing(billing_id uuid) returns boolean language plpgsql security definer set search_path='' as $$
declare current_status text;
begin
 if not public.is_finance() then return false; end if;
 select status into current_status from public.billing where id=billing_id for update;
 if current_status not in ('draft','issued') or exists(select from public.payments where invoice_id=billing_id) then return false; end if;
 update public.billing set status='void' where id=billing_id and status=current_status;
 return found;
end $$;
create function public.record_payment(invoice uuid, amount bigint, ref text) returns boolean language plpgsql security definer set search_path='' as $$
declare total bigint; paid bigint;
begin
 if not public.is_finance() or amount<=0 or length(trim(ref)) not between 1 and 100 then return false; end if;
 select total_cents into total from public.billing where id=invoice and kind='invoice' and status='issued' for update;
 if not found then return false; end if;
 select coalesce(sum(cents),0) into paid from public.payments where invoice_id=invoice;
 if paid+amount>total then return false; end if;
 insert into public.payments(invoice_id,cents,reference) values(invoice,amount,trim(ref)) on conflict do nothing;
 if not found then return false; end if;
 if paid+amount=total then update public.billing set status='paid' where id=invoice; end if;
 return true;
end $$;
revoke all on function public.issue_billing(uuid),public.void_billing(uuid),public.record_payment(uuid,bigint,text) from public,anon;
grant execute on function public.issue_billing(uuid),public.void_billing(uuid),public.record_payment(uuid,bigint,text) to authenticated;
