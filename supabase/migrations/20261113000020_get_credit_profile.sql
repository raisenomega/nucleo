-- Credit Intel · perfil de riesgo de crédito DETERMINISTA por cliente, desde el comportamiento
-- real de pago del negocio (NO un buró). El SQL computa score/tier/recomendación; el LLM narra.
-- Señales: exposición abierta, mora (DPD), % de pagos tardíos e historial. Tenant-seguro.

create or replace function public.get_credit_profile(p_customer_id uuid default null)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare _t uuid := current_tenant(); _res jsonb;
begin
  if not public.can_access_module('billing','view') then raise exception 'NOT_AUTHORIZED'; end if;
  with inv as (
    select i.customer_id, coalesce(cp.full_name, i.client_name, 'Sin cliente') as customer_name,
      i.total, i.balance, i.status, i.due_date, i.created_at
    from public.invoices i left join public.customer_profiles cp on cp.id = i.customer_id
    where i.tenant_id = _t and i.status <> 'cancelled'
      and (p_customer_id is null or i.customer_id = p_customer_id)
  ),
  pay as (
    select i.customer_id, greatest(0, p.payment_date - i.due_date) as days_late
    from public.invoice_payments p join public.invoices i on i.id = p.invoice_id
    where p.tenant_id = _t and i.status <> 'cancelled'
      and (p_customer_id is null or i.customer_id = p_customer_id)
  ),
  agg as (
    select inv.customer_id, max(inv.customer_name) as customer_name, count(*) as invoice_count,
      coalesce(sum(inv.total),0) as billed_total,
      coalesce(sum(case when inv.status <> 'paid' then inv.balance else 0 end),0) as open_balance,
      coalesce(sum(case when inv.status <> 'paid' and inv.due_date < current_date then inv.balance else 0 end),0) as overdue_balance,
      coalesce(max(case when inv.status <> 'paid' and inv.due_date < current_date then current_date - inv.due_date else 0 end),0) as max_dpd,
      max(inv.created_at)::date as last_invoice
    from inv group by inv.customer_id
  ),
  payagg as (
    select customer_id, count(*) as payment_count, round(avg(days_late),1) as avg_days_late,
      round(avg(case when days_late > 0 then 1 else 0 end)::numeric,2) as late_rate
    from pay group by customer_id
  ),
  scored as (
    select a.*, coalesce(pa.payment_count,0) as payment_count,
      coalesce(pa.avg_days_late,0) as avg_days_late, coalesce(pa.late_rate,0) as late_rate,
      round(a.billed_total / nullif(a.invoice_count,0), 2) as avg_invoice,
      least(100, round(
        (case when a.max_dpd >= 90 then 50 when a.max_dpd >= 60 then 35 when a.max_dpd >= 31 then 20 when a.max_dpd >= 1 then 10 else 0 end)
        + coalesce(pa.late_rate,0) * 30
        + least(20, coalesce((a.overdue_balance / nullif(a.billed_total,0)) * 20, 0))
      )) as risk_score
    from agg a left join payagg pa on pa.customer_id = a.customer_id
  )
  select coalesce(jsonb_agg(jsonb_build_object(
    'customer_id', customer_id, 'customer', customer_name, 'invoice_count', invoice_count,
    'billed_total', billed_total, 'avg_invoice', avg_invoice, 'open_balance', open_balance,
    'overdue_balance', overdue_balance, 'max_dpd', max_dpd, 'payment_count', payment_count,
    'avg_days_late', avg_days_late, 'late_rate', late_rate, 'last_invoice', last_invoice,
    'risk_score', risk_score,
    'tier', case when risk_score >= 60 then 'D' when risk_score >= 40 then 'C' when risk_score >= 20 then 'B' else 'A' end,
    'action', case when risk_score >= 60 then 'deny' when risk_score >= 40 then 'cap' else 'extend' end,
    'recommended_terms', case when risk_score >= 60 then 'prepay' when risk_score >= 20 then 'net_15' else 'net_30' end,
    'recommended_cap', case when risk_score >= 60 then 0 when risk_score >= 40 then round(open_balance)
      when risk_score >= 20 then round(greatest(open_balance, coalesce(avg_invoice,0) * 2))
      else round(greatest(open_balance, coalesce(avg_invoice,0) * 3)) end)
    order by risk_score desc, overdue_balance desc), '[]'::jsonb)
  into _res from scored;
  return _res;
end $$;
revoke all on function public.get_credit_profile(uuid) from public, anon;
grant execute on function public.get_credit_profile(uuid) to authenticated;
