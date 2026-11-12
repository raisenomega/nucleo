-- Arco 7 · Rodaja 2 — El cierre fiscal anual NO procede si el GL no cuadra.
-- Additivo: replica el cuerpo VIVO de close_fiscal_year (verificado con pg_get_functiondef) y SOLO agrega
-- el guard NOT_BALANCED (débitos<>créditos del año posteado) después del check ALREADY_CLOSED. Cero cambios
-- de lógica contable. Aplicado a prod por el owner (dashboard) el 2026-11-12; verificado objeto vivo.
create or replace function public.close_fiscal_year(p_year integer)
 returns uuid language plpgsql security definer set search_path to 'public'
as $function$
declare _t uuid := current_tenant(); _by uuid := auth.uid(); _je uuid; _ni numeric; _re uuid;
begin
  if not public.is_ceo_or_above() then raise exception 'No autorizado'; end if;
  if p_year >= extract(year from current_date)::int then raise exception 'PERIOD_NOT_ENDED'; end if;
  if exists (select 1 from public.journal_entries where tenant_id=_t and is_closing_entry and period_year=p_year and status<>'voided')
    then raise exception 'ALREADY_CLOSED'; end if;
  if (select coalesce(sum(l.debit)-sum(l.credit),0) from public.journal_entry_lines l
      join public.journal_entries e on e.id=l.entry_id
      where e.tenant_id=_t and e.period_year=p_year and e.status='posted') <> 0
    then raise exception 'NOT_BALANCED'; end if;
  select coalesce(sum(l.credit)-sum(l.debit),0) into _ni
    from public.journal_entry_lines l join public.journal_entries e on e.id=l.entry_id join public.chart_of_accounts a on a.id=l.account_id
    where e.tenant_id=_t and e.period_year=p_year and e.status='posted' and a.account_type in ('revenue','expense','cogs');
  if not exists (select 1 from public.journal_entries e join public.journal_entry_lines l on l.entry_id=e.id join public.chart_of_accounts a on a.id=l.account_id
    where e.tenant_id=_t and e.period_year=p_year and e.status='posted' and a.account_type in ('revenue','expense','cogs'))
    then raise exception 'NOTHING_TO_CLOSE'; end if;
  select id into _re from public.chart_of_accounts where tenant_id=_t and account_code='3300';
  insert into public.journal_entries (tenant_id, entry_date, description, entry_type, source_type, status, is_closing_entry, created_by)
    values (_t, make_date(p_year,12,31), 'Cierre fiscal año '||p_year, 'auto', 'closing', 'draft', true, _by) returning id into _je;
  insert into public.journal_entry_lines (tenant_id, entry_id, account_id, debit, credit, description)
  select _t, _je, a.id, greatest(-(sum(l.debit)-sum(l.credit)),0), greatest(sum(l.debit)-sum(l.credit),0), 'Cierre nominal'
    from public.journal_entry_lines l join public.journal_entries e on e.id=l.entry_id join public.chart_of_accounts a on a.id=l.account_id
    where e.tenant_id=_t and e.period_year=p_year and e.status='posted' and a.account_type in ('revenue','expense','cogs')
    group by a.id having sum(l.debit)<>sum(l.credit);
  if _ni <> 0 then
    insert into public.journal_entry_lines (tenant_id, entry_id, account_id, debit, credit, description)
      values (_t, _je, _re, greatest(-_ni,0), greatest(_ni,0), 'Utilidad neta a retenidas');
  end if;
  update public.journal_entries set status='posted', posted_at=now(), posted_by=_by where id=_je;
  return _je;
end $function$;
grant execute on function public.close_fiscal_year(int) to authenticated;
