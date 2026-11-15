-- Fase 1b — Drill-down de libro mayor por cuenta + detector de saldos anómalos.
-- Cierra backlog: d52f5a9e (contralor: saldo negativo en CxC 1120 sin forma de explicarlo)
-- y ac642b2b (auditor_interno: get_audit_findings no detecta saldos de cuenta anómalos).
-- Solo lectura: no muta datos. SECURITY DEFINER con gate accounting:view (igual que get_trial_balance).

-- 1) get_gl_account_ledger: detalle de asientos POSTEADOS de una cuenta con saldo corriente,
--    para explicar de dónde sale su saldo (p. ej. por qué CxC 1120 quedó negativa).
create or replace function public.get_gl_account_ledger(
  p_account_code text, p_year integer default null, p_month integer default null)
returns jsonb
language plpgsql
stable security definer
set search_path to 'public'
as $function$
declare _t uuid := current_tenant(); _res jsonb; _acc record;
begin
  if not public.can_access_module('accounting','view') then raise exception 'NOT_AUTHORIZED'; end if;
  select a.id, a.account_code, a.account_name, a.account_type, a.normal_balance
    into _acc
  from public.chart_of_accounts a
  where a.tenant_id = _t and a.account_code = p_account_code and not a.is_header
  limit 1;
  if _acc.id is null then
    return jsonb_build_object('error', 'account_not_found', 'account_code', p_account_code);
  end if;
  with lines as (
    select e.entry_number, e.entry_date, coalesce(l.description, e.description) as description,
      l.debit, l.credit,
      sum(case when _acc.normal_balance = 'debit' then l.debit - l.credit else l.credit - l.debit end)
        over (order by e.entry_date, e.entry_number, l.id rows unbounded preceding) as running_balance
    from public.journal_entry_lines l
    join public.journal_entries e on e.id = l.entry_id
    where l.account_id = _acc.id and e.tenant_id = _t and e.status = 'posted'
      and (p_year is null or e.period_year = p_year)
      and (p_month is null or e.period_month = p_month)
  )
  select jsonb_build_object(
    'account_code', _acc.account_code, 'account_name', _acc.account_name,
    'account_type', _acc.account_type, 'normal_balance', _acc.normal_balance,
    'total_debit', coalesce((select sum(debit) from lines), 0),
    'total_credit', coalesce((select sum(credit) from lines), 0),
    'balance', coalesce((select running_balance from lines
      order by entry_date desc, entry_number desc limit 1), 0),
    'entry_count', (select count(*) from lines),
    'entries', coalesce((select jsonb_agg(jsonb_build_object(
      'entry', entry_number, 'date', entry_date, 'description', description,
      'debit', debit, 'credit', credit, 'running_balance', running_balance)
      order by entry_date, entry_number) from lines), '[]'::jsonb)
  ) into _res;
  return _res;
end $function$;

grant execute on function public.get_gl_account_ledger(text, integer, integer) to authenticated;

-- 2) get_audit_findings: agrega bloque anomalous_balances. Una cuenta de saldo normal
--    deudor (activo/gasto) con saldo acreedor neto, o una de saldo normal acreedor
--    (pasivo/patrimonio/ingreso) con saldo deudor neto, es anómala y debe revisarse.
--    Así el saldo negativo de CxC 1120 se detecta automáticamente.
create or replace function public.get_audit_findings(p_days integer default 90)
returns jsonb
language plpgsql
stable security definer
set search_path to 'public'
as $function$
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
  ),
  anomalous as (
    select a.account_code, a.account_name, a.account_type, a.normal_balance,
      case when a.normal_balance = 'debit' then coalesce(sum(l.debit),0) - coalesce(sum(l.credit),0)
           else coalesce(sum(l.credit),0) - coalesce(sum(l.debit),0) end as balance
    from public.chart_of_accounts a
    left join (
      select l.account_id, l.debit, l.credit
      from public.journal_entry_lines l
      join public.journal_entries e on e.id = l.entry_id
      where e.tenant_id = _t and e.status = 'posted'
    ) l on l.account_id = a.id
    where a.tenant_id = _t and a.active and not a.is_header
    group by a.id, a.account_code, a.account_name, a.account_type, a.normal_balance
    having (case when a.normal_balance = 'debit' then coalesce(sum(l.debit),0) - coalesce(sum(l.credit),0)
                 else coalesce(sum(l.credit),0) - coalesce(sum(l.debit),0) end) < 0
  )
  select jsonb_build_object(
    'window_days', p_days,
    'duplicate_expenses', (select coalesce(jsonb_agg(jsonb_build_object(
      'category', category, 'amount', amount, 'count', n, 'total', total, 'since', since) order by total desc), '[]'::jsonb) from dup),
    'stale_draft_entries', (select coalesce(jsonb_agg(jsonb_build_object(
      'entry', entry_number, 'date', entry_date, 'description', description) order by entry_date), '[]'::jsonb) from drafts),
    'voided_entries', (select n from voids),
    'large_round_expenses', (select coalesce(jsonb_agg(jsonb_build_object(
      'date', expense_date, 'amount', amount, 'category', category) order by amount desc), '[]'::jsonb) from biground),
    'anomalous_balances', (select coalesce(jsonb_agg(jsonb_build_object(
      'account_code', account_code, 'account_name', account_name, 'account_type', account_type,
      'normal_balance', normal_balance, 'balance', round(balance, 2),
      'hint', 'Saldo contrario a su naturaleza; usar get_gl_account_ledger para ver los asientos.')
      order by balance) from anomalous), '[]'::jsonb)
  ) into _res;
  return _res;
end $function$;
