-- R7 capa 2 · Oficial de Rentas audita deducciones: gastos del negocio por categoría.
-- Wrapper read-only TENANT-SEGURO sobre expense_breakdown_for (que toma tid arbitrario y por eso fue
-- revocada de authenticated — NO se re-abre); fija current_tenant(). Cómputo determinista (SQL).
-- Migración solo-función (no define estructuras de datos). SECURITY DEFINER guardado por current_tenant().

create or replace function public.get_expense_breakdown(
  p_from date default date_trunc('month', current_date)::date,
  p_to date default (date_trunc('month', current_date) + interval '1 month')::date
) returns jsonb
language sql stable security definer set search_path = public as $$
  select public.expense_breakdown_for(public.current_tenant(), p_from, p_to);
$$;

revoke all on function public.get_expense_breakdown(date, date) from public, anon;
grant execute on function public.get_expense_breakdown(date, date) to authenticated;
