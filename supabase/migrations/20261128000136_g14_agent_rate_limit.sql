-- G14 / FORTRESS re-escaneo (real): agent-chat no tenía rate-limit por usuario contra la API de IA
-- → riesgo de costo/abuso, sobre todo en la DEMO (usa la key global del dueño). Tope por (tenant,usuario)
-- con ventana deslizante. Lo consume el Edge agent-chat (fail-open si este RPC no existe todavía).

begin;

create table if not exists public.agent_rate_log (
  id        bigint generated always as identity primary key,
  tenant_id uuid not null,
  user_id   uuid not null,
  at        timestamptz not null default now()
);
create index if not exists agent_rate_log_lookup on public.agent_rate_log (tenant_id, user_id, at desc);
alter table public.agent_rate_log enable row level security;  -- sin policies: sólo el RPC DEFINER escribe/lee

-- Devuelve true si se permite el turno; false si el usuario superó p_limit llamadas en p_window_secs.
create or replace function public._agent_rate_hit(p_limit int default 20, p_window_secs int default 60)
 returns boolean language plpgsql security definer set search_path to 'public' as $function$
declare _t uuid := public.current_tenant(); _u uuid := auth.uid(); _n int;
begin
  if _t is null or _u is null then return false; end if;
  delete from public.agent_rate_log where at < now() - interval '1 hour';   -- limpieza barata acotada
  select count(*) into _n from public.agent_rate_log
    where tenant_id=_t and user_id=_u and at > now() - make_interval(secs => p_window_secs);
  if _n >= p_limit then return false; end if;
  insert into public.agent_rate_log(tenant_id, user_id) values(_t, _u);
  return true;
end $function$;

revoke all on function public._agent_rate_hit(int, int) from public;
grant execute on function public._agent_rate_hit(int, int) to authenticated;

commit;
