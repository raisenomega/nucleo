-- Telemetría propia de Sophia: registra TODA consulta (texto + resultado), separada del Agent Backlog
-- (que es la bandeja de issues a reparar del dueño). Alimenta la mejora de precisión: qué pregunta la
-- gente y si Sophia acertó, resolvió flojo o falló. tenant_id + RLS; lectura SOLO super-admin vía RPC
-- definer (es cross-tenant). Escritura vía log_sophia_query (definer, tenant-scoped). El dueño pega este SQL.

begin;

create table if not exists public.sophia_query_log (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null default current_tenant() references public.tenants(id) on delete cascade,
  user_id uuid default auth.uid(),
  question text not null,
  outcome text not null check (outcome in ('hit_determinista','hit_ia','escalado','sin_destino')),
  destinations text[] not null default '{}',
  lang text,
  created_at timestamptz not null default now()
);

create index if not exists sophia_query_log_tenant_created on public.sophia_query_log (tenant_id, created_at desc);

alter table public.sophia_query_log enable row level security;
drop policy if exists sophia_query_log_read on public.sophia_query_log;
create policy sophia_query_log_read on public.sophia_query_log for select using (public.is_superadmin());
-- Sin policy de insert directo: se escribe solo vía log_sophia_query (security definer).

-- Registrar (authenticated, tenant-scoped). Fail-safe: sin tenant o pregunta vacía, no registra ni rompe.
create or replace function public.log_sophia_query(
  p_question text, p_outcome text, p_destinations text[] default '{}', p_lang text default null)
returns void language plpgsql security definer set search_path = public as $$
declare _t uuid := current_tenant();
begin
  if _t is null then return; end if;
  if p_question is null or btrim(p_question) = '' then return; end if;
  insert into public.sophia_query_log(tenant_id, question, outcome, destinations, lang)
  values (_t, left(btrim(p_question), 500),
          case when p_outcome in ('hit_determinista','hit_ia','escalado','sin_destino') then p_outcome else 'sin_destino' end,
          coalesce(p_destinations, '{}'), p_lang);
end $$;
revoke all on function public.log_sophia_query(text, text, text[], text) from public, anon;
grant execute on function public.log_sophia_query(text, text, text[], text) to authenticated;

-- Leer (SOLO super-admin): total + desglose por outcome + consultas recientes. Cross-tenant → super-admin.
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
           'destinations', destinations, 'tenant_id', tenant_id, 'at', created_at) order by created_at desc), '[]'::jsonb) into _res
  from (select id, question, outcome, destinations, tenant_id, created_at from public.sophia_query_log
        where created_at > now() - make_interval(days => p_days) order by created_at desc limit greatest(p_limit, 1)) q;
  return jsonb_build_object('total', _total, 'by_outcome', _by, 'items', _res);
end $$;
revoke all on function public.get_sophia_queries(int, int) from public, anon;
grant execute on function public.get_sophia_queries(int, int) to authenticated;

commit;
