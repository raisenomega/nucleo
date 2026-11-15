-- R3a · setting de base contable por tenant (ver docs-nucleo/AUDIT-FLUJO-VENTA.md, decisión C).
-- SOLO el setting; el posting basis-aware + fix de los 7 doble-posteos va en R3b. Default 'cash'
-- (efectivo) para PyMEs no estructuradas; el CEO lo elige en Settings → tarjeta de Contabilidad, junto
-- al toggle de GL. NO cambia el comportamiento del GL todavía (es aditivo e inerte hasta R3b).

alter table public.tenants add column if not exists accounting_basis text not null default 'cash'
  check (accounting_basis in ('cash','accrual'));

-- set_accounting_basis: solo CEO (espeja set_gl_enabled).
create or replace function public.set_accounting_basis(p_basis text)
returns text language plpgsql security definer set search_path = public as $$
declare _t uuid := current_tenant();
begin
  if not public.is_ceo_or_above() then raise exception 'No autorizado'; end if;
  if p_basis not in ('cash','accrual') then raise exception 'BASE_INVALIDA'; end if;
  update public.tenants set accounting_basis = p_basis where id = _t;
  return p_basis;
end $$;
revoke all on function public.set_accounting_basis(text) from public, anon;
grant execute on function public.set_accounting_basis(text) to authenticated;
