-- Fase 3a — Herramienta de DSO (e6a3115c, collector).
-- DSO (Days Sales Outstanding) = (AR facturado abierto / ventas a crédito del período) × días.
-- El "falta dato" era solo que ninguna herramienta lo computaba: el dato ya existe.
-- Ventas a crédito = facturas emitidas en el rango (toda factura es crédito; el cobro de ruta
-- en efectivo NO es crédito). field_debt_pending (cobros de ruta pendientes) se informa aparte.
-- Solo lectura. SECURITY DEFINER con gate billing:view (igual que get_ar_aging).

create or replace function public.get_dso(
  p_from date default (current_date - 90),
  p_to date default current_date)
returns jsonb
language plpgsql
stable security definer
set search_path to 'public'
as $function$
declare _t uuid := current_tenant(); _ar numeric; _credit numeric; _days int; _dso numeric; _field numeric;
begin
  if not public.can_access_module('billing','view') then raise exception 'NOT_AUTHORIZED'; end if;
  _days := greatest(1, (p_to - p_from) + 1);
  -- AR actual: balances de facturas abiertas (crédito emitido aún no cobrado).
  select coalesce(sum(i.balance), 0) into _ar from public.invoices i
    where i.tenant_id = _t and i.status not in ('paid','cancelled','draft');
  -- Ventas a crédito del período: facturas emitidas en el rango (toda factura es crédito).
  select coalesce(sum(i.total), 0) into _credit from public.invoices i
    where i.tenant_id = _t and i.status <> 'cancelled' and i.created_at::date between p_from and p_to;
  -- Cobros de ruta pendientes (deuda de campo), informados aparte: no son facturas.
  select coalesce(sum(s.estimated_amount), 0) into _field from public.route_stops s
    where s.tenant_id = _t and s.pending_collection = true and s.deleted_at is null;
  _dso := case when _credit > 0 then round(_ar / (_credit / _days::numeric), 1) else null end;
  return jsonb_build_object(
    'from', p_from, 'to', p_to, 'period_days', _days,
    'ar_balance', _ar, 'credit_sales', _credit, 'daily_credit_sales', round(_credit / _days::numeric, 2),
    'dso_days', _dso, 'field_debt_pending', _field,
    'interpretation', case
      when _dso is null then 'Sin ventas a crédito facturadas en el período: DSO no computable (el negocio cobra casi todo al contado por ruta).'
      when _dso <= 30 then 'Cobro rápido (DSO <= 30 días).'
      when _dso <= 45 then 'Saludable (DSO <= 45 días).'
      when _dso <= 60 then 'Cobro lento (DSO 45-60 días): revisar cartera.'
      else 'DSO alto (> 60 días): cartera envejecida, priorizar cobranza.' end,
    'note', 'DSO = (AR facturado abierto / ventas a crédito del período) × días. AR = balance de facturas abiertas al corte. Ventas a crédito = facturas emitidas en el rango. field_debt_pending = cobros de ruta pendientes (deuda de campo), aparte.');
end $function$;

grant execute on function public.get_dso(date, date) to authenticated;
