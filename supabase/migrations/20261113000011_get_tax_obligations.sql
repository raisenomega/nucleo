-- R7 · Oficial de Rentas (capa fiscal determinista)
-- Wrapper read-only TENANT-SEGURO sobre tax_obligations_for: fija current_tenant() en vez de aceptar
-- un tid arbitrario (por eso tax_obligations_for fue revocada de authenticated en migr 355 — NO se re-abre).
-- El cómputo sigue siendo determinista (SQL, desde ingresos/gastos/nómina reales); el agente solo narra.
-- Migración solo-función (no define tablas). SECURITY DEFINER guardado por current_tenant().

create or replace function public.get_tax_obligations(
  p_from date default date_trunc('month', current_date)::date,
  p_to date default (date_trunc('month', current_date) + interval '1 month')::date
) returns jsonb
language sql stable security definer set search_path = public as $$
  select public.tax_obligations_for(public.current_tenant(), p_from, p_to);
$$;

revoke all on function public.get_tax_obligations(date, date) from public, anon;
grant execute on function public.get_tax_obligations(date, date) to authenticated;
