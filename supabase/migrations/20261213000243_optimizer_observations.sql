-- FF-6c.4b (Slice 1) · BITÁCORA DEL EQUIPO · almacenamiento + pase derivado (voz del agente).
-- NO toca el motor sellado: un trigger sobre optimizer_runs (status->ready) dispara, vía pg_net, el Edge
-- optimizer-observe, que corre la PROPIA persona de cada agente sobre su sección ya generada y deposita
-- observaciones conversacionales tipadas. Contenido PAGO → tabla sin SELECT para authenticated (se leerá
-- solo por RPC definer gateado en el Slice 2). ZRamos entra por la subsidia, igual que el paquete.

create extension if not exists pg_net;

-- 1) Tabla: una fila por observación atómica (voz humana del agente).
create table if not exists public.optimizer_observations (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  period_month date not null,
  run_id uuid references public.optimizer_runs(id) on delete cascade,
  agent_code text not null,
  obs_type text not null check (obs_type in ('hallazgo','recomendacion','alerta','consejo')),
  title text not null default '',
  body text not null,
  citation text not null default '',
  source_badges jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists idx_optobs_tenant_month on public.optimizer_observations(tenant_id, period_month, created_at desc);

-- Aislamiento de tenant (defensa) + CANDADO: el contenido pago NO se lee directo por REST; solo el service_role
-- (el Edge) escribe y, en Slice 2, un RPC definer gateado lee. authenticated/anon sin SELECT de tabla.
alter table public.optimizer_observations enable row level security;
drop policy if exists optobs_tenant_select on public.optimizer_observations;
create policy optobs_tenant_select on public.optimizer_observations
  for select using (tenant_id = public.current_tenant());
revoke all on public.optimizer_observations from anon, authenticated;
grant all on public.optimizer_observations to service_role;

-- 2) Patch idempotente (solo service_role): borra las observaciones viejas del (tenant, mes) e inserta las nuevas.
create or replace function public.optimizer_observe_patch(
  p_tenant_id uuid, p_period_month date, p_run_id uuid, p_items jsonb
) returns integer language plpgsql security definer set search_path = public as $$
declare _n integer;
begin
  delete from public.optimizer_observations where tenant_id = p_tenant_id and period_month = p_period_month;
  insert into public.optimizer_observations
    (tenant_id, period_month, run_id, agent_code, obs_type, title, body, citation, source_badges)
  select p_tenant_id, p_period_month, p_run_id,
         coalesce(it->>'agent_code',''), it->>'obs_type', coalesce(it->>'title',''),
         coalesce(it->>'body',''), coalesce(it->>'citation',''), coalesce(it->'source_badges','[]'::jsonb)
  from jsonb_array_elements(coalesce(p_items,'[]'::jsonb)) as it
  where it->>'obs_type' in ('hallazgo','recomendacion','alerta','consejo')
    and coalesce(it->>'body','') <> '' and coalesce(it->>'agent_code','') <> '';
  get diagnostics _n = row_count;
  return _n;
end; $$;
revoke all on function public.optimizer_observe_patch(uuid, date, uuid, jsonb) from public, anon, authenticated;
grant execute on function public.optimizer_observe_patch(uuid, date, uuid, jsonb) to service_role;

-- 3) Trigger: al quedar un run 'ready' (y no estaba ready), dispara el pase derivado. Fail-open (un fallo del
-- disparo NUNCA rompe la corrida). Reusa av_scan_auth (bearer service_role, ya en Vault) + optimizer_observe_url.
create or replace function public._optimizer_on_run_ready()
returns trigger language plpgsql security definer set search_path = public, net, vault as $fn$
declare _url text; _auth text;
begin
  if new.status <> 'ready' then return new; end if;
  if tg_op = 'UPDATE' and old.status = 'ready' then return new; end if;
  select decrypted_secret into _auth from vault.decrypted_secrets where name = 'av_scan_auth' limit 1;
  select decrypted_secret into _url  from vault.decrypted_secrets where name = 'optimizer_observe_url' limit 1;
  if _url is null or _auth is null then return new; end if;
  perform net.http_post(
    url     := _url,
    headers := jsonb_build_object('Content-Type', 'application/json', 'Authorization', 'Bearer ' || _auth),
    body    := jsonb_build_object('tenant_id', new.tenant_id, 'period_month', to_char(new.period_month, 'YYYY-MM-DD'))
  );
  return new;
exception when others then
  return new;
end $fn$;
revoke execute on function public._optimizer_on_run_ready() from public, anon;

drop trigger if exists optimizer_observe_on_ready on public.optimizer_runs;
create trigger optimizer_observe_on_ready
  after insert or update on public.optimizer_runs
  for each row execute function public._optimizer_on_run_ready();
