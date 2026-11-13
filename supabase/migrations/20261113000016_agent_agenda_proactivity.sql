-- R7.3 · Proactividad: los agentes dejan notas en la agenda (con su identidad) + backbone fiscal
-- determinista MULTI-PAÍS (se activa según la jurisdicción del tenant = settings.fiscal_country).
-- Primera ESCRITURA de los agentes (bajo riesgo: un recordatorio). Fechas = de ley, no del LLM.

-- 1) Notas de agente en la agenda (capa propia; no ensucia appointments).
create table if not exists public.agent_agenda_notes (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  agent_code text not null,
  due_date date not null,
  due_time time,
  title text not null,
  detail text,
  category text,
  source text not null default 'agent',   -- agent | cron
  dedupe_key text,                         -- idempotencia del cron
  status text not null default 'pending',  -- pending | done
  created_at timestamptz not null default now(),
  unique (tenant_id, dedupe_key)
);
alter table public.agent_agenda_notes enable row level security;
drop policy if exists agent_agenda_notes_read on public.agent_agenda_notes;
create policy agent_agenda_notes_read on public.agent_agenda_notes for select using (tenant_id = public.current_tenant());
grant select on public.agent_agenda_notes to authenticated;

create or replace function public.leave_agenda_note(p_agent_code text, p_due_date date, p_title text, p_detail text default null, p_due_time time default null, p_category text default null)
returns uuid language plpgsql security definer set search_path = public as $$
declare _id uuid;
begin
  insert into public.agent_agenda_notes (tenant_id, agent_code, due_date, due_time, title, detail, category, source)
  values (public.current_tenant(), p_agent_code, p_due_date, p_due_time, p_title, p_detail, p_category, 'agent')
  returning id into _id;
  return _id;
end; $$;
grant execute on function public.leave_agenda_note(text, date, text, text, time, text) to authenticated;

create or replace function public.get_agent_agenda_notes(p_from date default current_date, p_to date default (current_date + interval '60 days')::date)
returns jsonb language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object('id',id,'agentCode',agent_code,'dueDate',due_date,'dueTime',due_time,
    'title',title,'detail',detail,'category',category,'source',source) order by due_date, due_time), '[]'::jsonb)
  from public.agent_agenda_notes
  where tenant_id = public.current_tenant() and status = 'pending' and due_date between p_from and p_to;
$$;
grant execute on function public.get_agent_agenda_notes(date, date) to authenticated;

-- 2) Calendario fiscal MULTI-PAÍS. jurisdiction = código de país (PR/US/MX/CO/PE/VE...). note = aviso
--    cuando la fecha es referencial (varía por NIT/RUC/régimen). Seed verificable; ampliable por CPA.
create table if not exists public.fiscal_calendar (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid,
  jurisdiction text not null default 'PR',
  name text not null,
  frequency text not null,   -- monthly | annual
  due_day int,
  due_month int,
  note text,
  source_url text,
  active boolean not null default true
);
alter table public.fiscal_calendar add column if not exists note text;
alter table public.fiscal_calendar enable row level security;
drop policy if exists fiscal_calendar_read on public.fiscal_calendar;
create policy fiscal_calendar_read on public.fiscal_calendar for select using (tenant_id is null or tenant_id = public.current_tenant());
grant select on public.fiscal_calendar to authenticated;

insert into public.fiscal_calendar (tenant_id, jurisdiction, name, frequency, due_day, due_month, note, source_url) values
  (null,'PR','IVU mensual (SURI)','monthly',20,null,null,'https://www.hacienda.pr.gov/'),
  (null,'PR','Informe Anual y Derecho Anual de la LLC','annual',15,4,null,'https://rceweb.estado.pr.gov/'),
  (null,'PR','Planilla de contribución sobre ingresos','annual',15,4,null,'https://www.hacienda.pr.gov/'),
  (null,'US','Federal income tax return (IRS)','annual',15,4,null,'https://www.irs.gov/'),
  (null,'MX','Declaración mensual IVA/ISR (SAT)','monthly',17,null,null,'https://www.sat.gob.mx/'),
  (null,'MX','Declaración anual personas morales (SAT)','annual',31,3,null,'https://www.sat.gob.mx/'),
  (null,'CO','Declaración de renta (DIAN)','annual',30,4,'Fecha REFERENCIAL — el día exacto depende de tu NIT; confírmalo con tu CPA/DIAN.','https://www.dian.gov.co/'),
  (null,'PE','Declaración jurada anual de renta (SUNAT)','annual',31,3,'Fecha REFERENCIAL — depende del cronograma SUNAT por RUC; confírmalo con tu CPA.','https://www.sunat.gob.pe/'),
  (null,'VE','ISLR anual (SENIAT)','annual',31,3,'Fecha REFERENCIAL — dentro de los 3 meses del cierre fiscal; confírmalo con tu CPA.','https://www.seniat.gob.ve/')
on conflict do nothing;

-- 3) Sync determinista por jurisdicción del tenant → llena los próximos vencimientos (idempotente).
create or replace function public.sync_fiscal_deadlines() returns int
language plpgsql security definer set search_path = public as $$
declare _n int := 0; _t record; _c record; _due date; _key text; _country text;
begin
  for _t in select distinct tenant_id from public.agent_entitlements where agent_code = 'oficial_rentas' and active loop
    _country := coalesce((select value #>> '{}' from public.settings where tenant_id = _t.tenant_id and key = 'fiscal_country'), 'PR');
    for _c in select * from public.fiscal_calendar where active and (jurisdiction = _country or jurisdiction = 'ALL')
              and (tenant_id is null or tenant_id = _t.tenant_id) loop
      _due := case
        when _c.frequency = 'monthly' then
          case when extract(day from current_date) <= coalesce(_c.due_day, 20)
            then date_trunc('month', current_date)::date + (coalesce(_c.due_day, 20) - 1)
            else (date_trunc('month', current_date) + interval '1 month')::date + (coalesce(_c.due_day, 20) - 1) end
        when _c.frequency = 'annual' then
          case when make_date(extract(year from current_date)::int, coalesce(_c.due_month, 4), coalesce(_c.due_day, 15)) >= current_date
            then make_date(extract(year from current_date)::int, coalesce(_c.due_month, 4), coalesce(_c.due_day, 15))
            else make_date(extract(year from current_date)::int + 1, coalesce(_c.due_month, 4), coalesce(_c.due_day, 15)) end
        else null end;
      if _due is not null then
        _key := 'fiscal:' || _c.id || ':' || _due;
        insert into public.agent_agenda_notes (tenant_id, agent_code, due_date, title, detail, category, source, dedupe_key)
        values (_t.tenant_id, 'oficial_rentas', _due, _c.name || ' — vence',
          'Recordatorio fiscal (prepara, no radica). Confirma con tu CPA. ' || coalesce(_c.note || ' ', '') || 'Fuente: ' || coalesce(_c.source_url, ''),
          'fiscal', 'cron', _key)
        on conflict (tenant_id, dedupe_key) do nothing;
        if found then _n := _n + 1; end if;
      end if;
    end loop;
  end loop;
  return _n;
end; $$;

select cron.schedule('sync_fiscal_deadlines_daily', '0 6 * * *', $$select public.sync_fiscal_deadlines();$$);
select public.sync_fiscal_deadlines();
