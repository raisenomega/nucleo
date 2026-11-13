-- Contador · calendario fiscal del negocio (determinista, por jurisdicción del tenant).
-- Lee fiscal_calendar según settings.fiscal_country (+ 'ALL') y calcula el PRÓXIMO vencimiento
-- de cada planilla/formulario. Las fechas las calcula SQL (no el LLM). Migración solo-función.

create or replace function public.get_fiscal_calendar()
returns jsonb language sql stable security definer set search_path = public as $$
  with country as (
    select coalesce(
      (select value #>> '{}' from public.settings
        where tenant_id = public.current_tenant() and key = 'fiscal_country'), 'PR') as code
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
