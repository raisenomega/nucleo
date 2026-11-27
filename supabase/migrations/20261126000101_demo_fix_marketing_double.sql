-- DEMO-SEED FIX (D8) · Doble conteo de Marketing en el P&L de la demo.
-- CAUSA: el trigger vivo `trg_marketing_expense` ya ESPEJA cada fila de `marketing_expenses` dentro de
-- la tabla `expenses` (categoría Marketing → GL 6400). Como `_demo_expenses` ADEMÁS sembraba una
-- categoría de gasto 'Marketing' (35 filas), el marketing quedaba 2× (175 filas = 140 espejadas + 35).
-- FIX: quitar 'Marketing' de `_demo_expenses` → marketing_expenses (S2) es la ÚNICA fuente; el trigger
-- lo espeja a gastos + GL una sola vez. Sube el neto ~$112k (corrige el margen de la demo).
-- Las demás categorías de opex quedan idénticas. Solo cambia la demo; nada de tenants activos/nuevos.

create or replace function public._demo_expenses(_tenant uuid, _actor uuid)
 returns void language plpgsql security definer set search_path to 'public'
as $fn$
declare _pm uuid;
begin
  -- categorías de gasto mapeadas a su cuenta (SIN Marketing: lo aporta marketing_expenses vía trigger)
  insert into public.categories (tenant_id, kind, label, account_id, sort)
  select _tenant, 'expense', x.label, (select id from public.chart_of_accounts where tenant_id=_tenant and account_code=x.code), x.srt
  from (values ('Alquiler','6200',1),('Servicios Públicos','6300',2),
    ('Seguros','6500',4),('Mantenimiento de Flota','6600',5),('Combustible','6800',6),('Gastos Varios','6900',7)
  ) x(label,code,srt)
  on conflict (tenant_id, kind, label) do update set account_id=excluded.account_id;
  insert into public.categories (tenant_id, kind, label, sort) values (_tenant,'payment_method','Efectivo',1)
  on conflict (tenant_id, kind, label) do nothing;
  select id into _pm from public.categories where tenant_id=_tenant and kind='payment_method' and label='Efectivo' limit 1;

  -- gastos/mes como % del ingreso del mes (SIN Marketing → se evita el doble conteo)
  insert into public.expenses (tenant_id, category_id, payment_method_id, amount, expense_date, created_by, created_at)
  select _tenant, cat.id, _pm, round(r.rev * e.pct, 2), (r.m + e.day), _actor, (r.m + e.day)::timestamptz
  from (select date_trunc('month',created_at)::date as m, sum(subtotal) as rev from public.invoices where tenant_id=_tenant group by 1) r
  cross join (values ('Alquiler',0.025,3),('Servicios Públicos',0.015,8),
    ('Seguros',0.015,5),('Mantenimiento de Flota',0.025,18),('Combustible',0.04,22),('Gastos Varios',0.02,25)
  ) e(label,pct,day)
  join public.categories cat on cat.tenant_id=_tenant and cat.kind='expense' and cat.label=e.label;
end $fn$;
revoke execute on function public._demo_expenses(uuid,uuid) from public, anon, authenticated;
