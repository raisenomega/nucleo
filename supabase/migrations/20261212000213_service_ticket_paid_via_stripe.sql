-- 213 · Portal R-Recon2 — procedencia "Pagado (Stripe)" en Mis servicios del cliente.
-- Añade paid_via_stripe (= la parada quedó ligada a una suscripción Stripe vía R-Recon1). Cambia el
-- RETURNS TABLE, así que DROP+CREATE (OR REPLACE no permite cambiar el tipo de retorno). Al recrear se
-- reintroduce EXECUTE a PUBLIC → se revoca y se regrantea a authenticated (gotcha documentado).
drop function if exists public.customer_service_tickets();
create function public.customer_service_tickets()
returns table(
  id uuid, service_type text, status text, completed_at timestamptz,
  scheduled_time time, address text, amount numeric, notes text,
  pending_collection boolean, payment_method text, vehicle text,
  evidence_before text[], evidence_after text[], paid_via_stripe boolean
) language sql stable security definer set search_path to 'public' as $$
  select rs.id, rs.service_type, rs.status, rs.completed_at,
    rs.scheduled_time, rs.address,
    coalesce(rs.actual_amount, rs.estimated_amount) as amount, rs.notes,
    rs.pending_collection, pm.label as payment_method, ta.name as vehicle,
    rs.evidence_before, rs.evidence_after,
    rs.stripe_subscription_id is not null as paid_via_stripe
  from public.route_stops rs
  join public.service_routes sr on sr.id = rs.route_id
  left join public.categories pm on pm.id = rs.payment_method_id
  left join public.tenant_assets ta on ta.id = sr.asset_id
  where rs.deleted_at is null
    and exists (
      select 1 from public.customer_profiles cp
      where cp.user_id = auth.uid() and cp.tenant_id = rs.tenant_id
        and nullif(regexp_replace(coalesce(cp.phone, ''), '\D', '', 'g'), '') is not null
        and regexp_replace(coalesce(cp.phone, ''), '\D', '', 'g') = regexp_replace(coalesce(rs.phone, ''), '\D', '', 'g')
    )
  order by rs.completed_at desc nulls last, rs.scheduled_time desc;
$$;

revoke execute on function public.customer_service_tickets() from public;
grant execute on function public.customer_service_tickets() to authenticated;
