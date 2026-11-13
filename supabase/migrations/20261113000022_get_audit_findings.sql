-- Auditor Interno · hallazgos de control DETERMINISTAS (no reinventa GUARDIAN/SENTINEL; vive a nivel
-- del tenant). Señales: gastos duplicados (mismo monto+categoría en pocos días), asientos en borrador
-- viejos, asientos anulados en la ventana, y gastos grandes "redondos". El SQL detecta; el LLM narra.

create or replace function public.get_audit_findings(p_days int default 90)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare _t uuid := current_tenant(); _res jsonb;
begin
  if not public.can_access_module('accounting', 'view') then raise exception 'NOT_AUTHORIZED'; end if;
  with dup as (
    select c.label as category, e.amount, count(*) as n, round(sum(e.amount), 2) as total, min(e.expense_date) as since
    from public.expenses e left join public.categories c on c.id = e.category_id
    where e.tenant_id = _t and e.deleted_at is null and e.expense_date >= current_date - p_days
    group by c.label, e.amount
    having count(*) > 1
  ),
  drafts as (
    select entry_number, entry_date, description
    from public.journal_entries
    where tenant_id = _t and status = 'draft' and entry_date < current_date - 30
  ),
  voids as (
    select count(*) as n from public.journal_entries
    where tenant_id = _t and status = 'voided' and entry_date >= current_date - p_days
  ),
  biground as (
    select e.expense_date, e.amount, c.label as category
    from public.expenses e left join public.categories c on c.id = e.category_id
    where e.tenant_id = _t and e.deleted_at is null and e.expense_date >= current_date - p_days
      and e.amount >= 1000 and (e.amount * 100)::bigint % 50000 = 0
  )
  select jsonb_build_object(
    'window_days', p_days,
    'duplicate_expenses', (select coalesce(jsonb_agg(jsonb_build_object(
      'category', category, 'amount', amount, 'count', n, 'total', total, 'since', since) order by total desc), '[]'::jsonb) from dup),
    'stale_draft_entries', (select coalesce(jsonb_agg(jsonb_build_object(
      'entry', entry_number, 'date', entry_date, 'description', description) order by entry_date), '[]'::jsonb) from drafts),
    'voided_entries', (select n from voids),
    'large_round_expenses', (select coalesce(jsonb_agg(jsonb_build_object(
      'date', expense_date, 'amount', amount, 'category', category) order by amount desc), '[]'::jsonb) from biground)
  ) into _res;
  return _res;
end;
$$;
revoke all on function public.get_audit_findings(int) from public, anon;
grant execute on function public.get_audit_findings(int) to authenticated;
