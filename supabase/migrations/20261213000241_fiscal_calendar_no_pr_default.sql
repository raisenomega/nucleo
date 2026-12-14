-- FF6D-2 (ALTA/correctitud) · Quitar el default 'PR' hardcodeado del calendario fiscal.
-- Bug: get_fiscal_calendar hacía coalesce((select settings.fiscal_country...), 'PR') → un tenant sin
-- jurisdicción fijada (o un llamador sin tenant) veía el calendario de PR, EQUIVOCADO para un no-PR.
-- Fix: sin fiscal_country, code = NULL → el filtro (jurisdiction = code OR 'ALL') resuelve a SOLO 'ALL'
-- (universal), nunca a una jurisdicción específica. Los tenants PR (fiscal_country='PR' seteado) no cambian.

create or replace function public.get_fiscal_calendar()
returns jsonb language sql stable security definer set search_path = public as $$
  with country as (
    select (select value #>> '{}' from public.settings
              where tenant_id = public.current_tenant() and key = 'fiscal_country') as code
  )
  select coalesce(jsonb_agg(jsonb_build_object(
    'name', name, 'jurisdiction', jurisdiction, 'frequency', frequency,
    'due_day', due_day, 'due_month', due_month, 'next_due', next_due,
    'note', note, 'source_url', source_url) order by next_due), '[]'::jsonb)
  from (
    select fc.name, fc.jurisdiction, fc.frequency, fc.due_day, fc.due_month, fc.note, fc.source_url,
      case when fc.frequency = 'monthly' then
        (case when make_date(extract(year from current_date)::int, extract(month from current_date)::int, least(fc.due_day, 28)) >= current_date
              then make_date(extract(year from current_date)::int, extract(month from current_date)::int, least(fc.due_day, 28))
              else (make_date(extract(year from current_date)::int, extract(month from current_date)::int, least(fc.due_day, 28)) + interval '1 month')::date end)
      else
        (case when make_date(extract(year from current_date)::int, fc.due_month, least(fc.due_day, 28)) >= current_date
              then make_date(extract(year from current_date)::int, fc.due_month, least(fc.due_day, 28))
              else make_date(extract(year from current_date)::int + 1, fc.due_month, least(fc.due_day, 28)) end)
      end as next_due
    from public.fiscal_calendar fc, country
    where fc.active and (fc.jurisdiction = country.code or fc.jurisdiction = 'ALL')
      and (fc.tenant_id is null or fc.tenant_id = public.current_tenant())
  ) t;
$$;
revoke all on function public.get_fiscal_calendar() from public, anon;
grant execute on function public.get_fiscal_calendar() to authenticated;

-- get_compliance_notice: calcula el tenant UNA vez y guarda el estimado contra llamador sin tenant
-- (null -> estimates null, en vez de tax_obligations_for(null,...)). El calendario ya es NULL-safe arriba.
create or replace function public.get_compliance_notice()
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare v_tenant uuid := public.current_tenant();
begin
  return jsonb_build_object(
    'calendar', public.get_fiscal_calendar(),
    'estimates', case when v_tenant is null then null else public.tax_obligations_for(
      v_tenant,
      date_trunc('month', current_date)::date,
      (date_trunc('month', current_date) + interval '1 month')::date) end
  );
end; $$;
revoke all on function public.get_compliance_notice() from public, anon;
grant execute on function public.get_compliance_notice() to authenticated;
