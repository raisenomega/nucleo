-- FF-6c.3 · Lectura del paquete depositado, con CANDADO REAL por entitlement + cierre del leak.
-- El candado de venta vive en optimizer_entitlements (por tenant+mes); la RLS de optimizer_runs filtra por
-- FILA (tus meses), NO por "pagado". Sin esto, un tenant podría leer su package jsonb directo por REST y
-- saltarse el paywall. Cierre: (1) quitar lectura directa de columnas sensibles; (2) exponer el contenido
-- SOLO por este RPC gateado, que redacta un teaser si está bloqueado y entrega el paquete si está desbloqueado.

-- (1) Cierre del leak: nadie lee package/provenance/ai_cost_usd directo. El resto (metadata) sigue legible.
revoke select (package, provenance, ai_cost_usd) on public.optimizer_runs from anon, authenticated;

-- (2) Lectura gateada. SECURITY DEFINER (para leer las columnas ya revocadas) + filtro de tenant EXPLÍCITO
-- (definer salta RLS) + chequeo de entitlement. Es lectura USER-facing (hay JWT), así current_tenant() aplica.
create or replace function public.get_optimizer_package(p_period_month date)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  v_tenant uuid := public.current_tenant();
  v_run public.optimizer_runs%rowtype;
  v_unlocked boolean;
begin
  if v_tenant is null then
    return jsonb_build_object('state', 'none');
  end if;
  select * into v_run from public.optimizer_runs
    where tenant_id = v_tenant and period_month = p_period_month;
  if not found or v_run.status <> 'ready' or v_run.package is null then
    return jsonb_build_object('state', 'none');
  end if;
  select coalesce(e.status = 'unlocked', false) into v_unlocked
    from public.optimizer_entitlements e
    where e.tenant_id = v_tenant and e.period_month = p_period_month;
  if coalesce(v_unlocked, false) then
    return jsonb_build_object(
      'state', 'unlocked',
      'period', to_char(v_run.period_month, 'YYYY-MM-DD'),
      'package', v_run.package,
      'provenance', v_run.provenance,
      'generated_at', v_run.updated_at
    );
  end if;
  -- Teaser redactado: la FORMA del valor, sin cifras ni texto vendible.
  return jsonb_build_object(
    'state', 'locked',
    'period', to_char(v_run.period_month, 'YYYY-MM-DD'),
    'teaser', jsonb_build_object(
      'section_count', 3,
      'deductions_analyzed', coalesce((v_run.package->'data_snapshot'->>'deductions_count')::int, 0),
      'mode', coalesce(v_run.package->>'mode', ''),
      'generated_at', v_run.updated_at
    )
  );
end; $$;
revoke all on function public.get_optimizer_package(date) from public, anon;
grant execute on function public.get_optimizer_package(date) to authenticated;
