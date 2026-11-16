-- A2A PIZARRÓN (blackboard asíncrono): comunicación COLECTIVA entre agentes SIN llamadas anidadas síncronas
-- (que revientan el muro del Edge) y SIN el COO de relé. Cada agente corre PLANO: lee el pizarrón → aporta →
-- postea. El COO planifica rondas, no transporta mensajes. Ver docs-nucleo/A2A-COMUNICACION-NUCLEO.md.

create table if not exists public.agent_board (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  topic text not null,                      -- la pregunta/tema de la colaboración
  round int not null default 1,
  author_agent text not null,               -- quién escribió (lo SETEA el servidor, no el prompt → autoría firmada)
  to_agent text,                            -- destinatario opcional (pregunta dirigida)
  kind text not null,                       -- hallazgo | pregunta | respuesta | sintesis
  text text not null,
  created_at timestamptz not null default now()
);
create index if not exists idx_agent_board_topic on public.agent_board (tenant_id, topic, created_at);
alter table public.agent_board enable row level security;

-- Lectura: dueño/superadmin de su tenant (el Edge lee con el JWT del usuario para inyectar el pizarrón).
drop policy if exists ab_owner_read on public.agent_board;
create policy ab_owner_read on public.agent_board
  for select using (public.is_superadmin() or (tenant_id = current_tenant() and public.is_ceo_or_above()));

-- Postea un mensaje. El AUTOR lo decide el servidor (el Edge pasa el código del agente que corrió), NO el prompt.
create or replace function public.post_board_message(p_topic text, p_round int, p_author text, p_to text, p_kind text, p_text text)
returns uuid language plpgsql security definer set search_path to 'public'
as $function$
declare _id uuid;
begin
  if not (public.is_ceo_or_above() or public.is_superadmin()) then raise exception 'NOT_AUTHORIZED'; end if;
  insert into public.agent_board (tenant_id, topic, round, author_agent, to_agent, kind, text)
  values (current_tenant(), p_topic, greatest(p_round, 1), p_author, nullif(p_to, ''), coalesce(nullif(p_kind,''),'hallazgo'), left(p_text, 4000))
  returning id into _id;
  return _id;
end
$function$;
