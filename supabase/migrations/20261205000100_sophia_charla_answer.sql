-- Rebanada 1 del pulido de Sophia: medir que conversa amable SIN disparar acción. Agrega el outcome
-- 'charla' (conversación dentro de sus funciones, cero acción) y la columna answer (la respuesta de
-- Sophia) para poder LEER que fue amable/coherente, no solo contar. Default seguro = 'charla' (no acción).
-- Sin cambio de tabla más allá de la columna. El dueño pega este SQL.

begin;

alter table public.sophia_query_log drop constraint if exists sophia_query_log_outcome_check;
alter table public.sophia_query_log add constraint sophia_query_log_outcome_check
  check (outcome in ('hit_determinista','hit_ia','charla','escalado','sin_destino'));
alter table public.sophia_query_log add column if not exists answer text;

drop function if exists public.log_sophia_query(text, text, text[], text);
create or replace function public.log_sophia_query(
  p_question text, p_outcome text, p_destinations text[] default '{}', p_answer text default null, p_lang text default null)
returns void language plpgsql security definer set search_path = public as $$
declare _t uuid := current_tenant();
begin
  if _t is null then return; end if;
  if p_question is null or btrim(p_question) = '' then return; end if;
  insert into public.sophia_query_log(tenant_id, question, outcome, destinations, answer, lang)
  values (_t, left(btrim(p_question), 500),
          case when p_outcome in ('hit_determinista','hit_ia','charla','escalado','sin_destino') then p_outcome else 'charla' end,
          coalesce(p_destinations, '{}'), left(p_answer, 1000), p_lang);
end $$;
revoke all on function public.log_sophia_query(text, text, text[], text, text) from public, anon;
grant execute on function public.log_sophia_query(text, text, text[], text, text) to authenticated;

create or replace function public.get_sophia_queries(p_days int default 30, p_limit int default 100)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare _res jsonb; _by jsonb; _total bigint;
begin
  if not public.is_superadmin() then return jsonb_build_object('error', 'forbidden'); end if;
  select count(*) into _total from public.sophia_query_log where created_at > now() - make_interval(days => p_days);
  select coalesce(jsonb_agg(jsonb_build_object('outcome', outcome, 'n', n) order by n desc), '[]'::jsonb) into _by
  from (select outcome, count(*) n from public.sophia_query_log
        where created_at > now() - make_interval(days => p_days) group by outcome) z;
  select coalesce(jsonb_agg(jsonb_build_object('id', id, 'question', question, 'outcome', outcome,
           'destinations', destinations, 'answer', answer, 'tenant_id', tenant_id, 'at', created_at) order by created_at desc), '[]'::jsonb) into _res
  from (select id, question, outcome, destinations, answer, tenant_id, created_at from public.sophia_query_log
        where created_at > now() - make_interval(days => p_days) order by created_at desc limit greatest(p_limit, 1)) q;
  return jsonb_build_object('total', _total, 'by_outcome', _by, 'items', _res);
end $$;
revoke all on function public.get_sophia_queries(int, int) from public, anon;
grant execute on function public.get_sophia_queries(int, int) to authenticated;

commit;
