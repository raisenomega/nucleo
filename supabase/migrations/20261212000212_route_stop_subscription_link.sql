-- 212 · Reconciliación Stripe→parada (R-Recon1) — enlace explícito parada↔suscripción + cierre honesto.
-- El empleado marca una visita como cubierta por la suscripción Stripe del cliente: completa la parada,
-- la liga a la suscripción y postea el income con método "Suscripción (Stripe)" (procedencia honesta;
-- la renovación Stripe no postea income aparte → aquí queda el ingreso, sin duplicar). Sin llamada externa.
alter table public.route_stops add column if not exists stripe_subscription_id uuid references public.stripe_subscriptions(id) on delete set null;
create index if not exists idx_route_stops_subscription on public.route_stops(stripe_subscription_id);

create or replace function public.complete_route_stop_subscription(p_stop_id uuid, p_subscription_id uuid)
returns void language plpgsql security definer set search_path = public as $$
declare _s public.route_stops%rowtype; _r public.service_routes%rowtype; _cat uuid; _pm uuid; _inc uuid; _pend int;
begin
  select * into _s from public.route_stops where id = p_stop_id;
  if not found then raise exception 'stop not found'; end if;
  select * into _r from public.service_routes where id = _s.route_id;
  if not (public.can_access_module('routes','edit') or _r.created_by = auth.uid() or _r.assigned_to = auth.uid())
    then raise exception 'not authorized'; end if;
  if _s.status = 'Completada' then raise exception 'already completed'; end if;
  -- La suscripción debe ser del mismo tenant y del mismo cliente (match por teléfono normalizado).
  if not exists (
    select 1 from public.stripe_subscriptions ss
    where ss.id = p_subscription_id and ss.tenant_id = current_tenant()
      and nullif(regexp_replace(coalesce(ss.customer_phone, ''), '\D', '', 'g'), '') is not null
      and regexp_replace(coalesce(ss.customer_phone, ''), '\D', '', 'g') = regexp_replace(coalesce(_s.phone, ''), '\D', '', 'g')
  ) then raise exception 'subscription not owned by stop customer'; end if;
  -- Income con método "Suscripción (Stripe)"; idempotente (no duplica si la parada ya tenía ingreso).
  _inc := _s.linked_income_id;
  if _inc is null and coalesce(_s.estimated_amount, 0) > 0 then
    select id into _cat from public.categories where tenant_id = current_tenant() and kind = 'income' and label = 'Servicio de ruta' limit 1;
    if _cat is null then insert into public.categories (tenant_id, kind, label, sort) values (current_tenant(), 'income', 'Servicio de ruta', 90) returning id into _cat; end if;
    select id into _pm from public.categories where tenant_id = current_tenant() and kind = 'payment_method' and label = 'Suscripción (Stripe)' limit 1;
    if _pm is null then insert into public.categories (tenant_id, kind, label, sort) values (current_tenant(), 'payment_method', 'Suscripción (Stripe)', 88) returning id into _pm; end if;
    insert into public.income (tenant_id, category_id, payment_method_id, amount, income_date, notes, created_by)
      values (current_tenant(), _cat, _pm, _s.estimated_amount, _r.route_date,
        'Ruta (suscripción): ' || coalesce(_s.client_name, '') || ' - ' || coalesce(_s.service_type, ''), auth.uid())
      returning id into _inc;
  end if;
  update public.route_stops set status = 'Completada', actual_amount = coalesce(_s.actual_amount, _s.estimated_amount),
    completed_at = now(), linked_income_id = _inc, stripe_subscription_id = p_subscription_id,
    payment_method_id = coalesce(_pm, payment_method_id), pending_collection = false where id = p_stop_id;
  select count(*) into _pend from public.route_stops where route_id = _s.route_id and status <> 'Completada';
  if _pend = 0 then update public.service_routes set status = 'Completada' where id = _s.route_id; end if;
end $$;

revoke execute on function public.complete_route_stop_subscription(uuid, uuid) from public;
grant execute on function public.complete_route_stop_subscription(uuid, uuid) to authenticated;
