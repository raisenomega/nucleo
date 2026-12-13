-- FF-3 · Aviso de cumplimiento GRATIS (Decisión A, legal-first).
-- Une el calendario fiscal (planillas aplicables + próximas fechas, get_fiscal_calendar)
-- con el estimado del período (GL × tax_obligation_rules, tax_obligations_for).
-- Camino INDEPENDIENTE del add-on y del entitlement: se sirve SIEMPRE, aunque el mes no
-- esté pagado ni el add-on activo. Un paywall jamás puede ocultar un vencimiento.
-- Migración solo-función (reusa objetos ya vivos). Sin tabla nueva.

create or replace function public.get_compliance_notice()
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'calendar', public.get_fiscal_calendar(),
    'estimates', public.tax_obligations_for(
      public.current_tenant(),
      date_trunc('month', current_date)::date,
      (date_trunc('month', current_date) + interval '1 month')::date)
  );
$$;

revoke all on function public.get_compliance_notice() from public, anon;
grant execute on function public.get_compliance_notice() to authenticated;
