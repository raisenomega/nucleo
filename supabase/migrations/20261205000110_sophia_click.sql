-- Precisión con lupa: registrar el CLIC en el chip sugerido. Permite medir acierto real (Sophia sugirió X,
-- el usuario tocó Y) en vez de solo juzgar leyendo. log_sophia_query ahora DEVUELVE el id de la fila para
-- poder atar el clic; log_sophia_click marca la fila (solo el primer clic, tenant-safe). El dueño pega este SQL.

begin;

alter table public.sophia_query_log add column if not exists clicked text;
alter table public.sophia_query_log add column if not exists clicked_at timestamptz;

drop function if exists public.log_sophia_query(text, text, text[], text, text);
create or replace function public.log_sophia_query(
  p_question text, p_outcome text, p_destinations text[] default '{}', p_answer text default null, p_lang text default null)
returns uuid language plpgsql security definer set search_path = public as $$
declare _t uuid := current_tenant(); _id uuid;
begin
  if _t is null then return null; end if;
  if p_question is null or btrim(p_question) = '' then return null; end if;
  insert into public.sophia_query_log(tenant_id, question, outcome, destinations, answer, lang)
  values (_t, left(btrim(p_question), 500),
          case when p_outcome in ('hit_determinista','hit_ia','charla','escalado','sin_destino') then p_outcome else 'charla' end,
          coalesce(p_destinations, '{}'), left(p_answer, 1000), p_lang)
  returning id into _id;
  return _id;
end $$;
revoke all on function public.log_sophia_query(text, text, text[], text, text) from public, anon;
grant execute on function public.log_sophia_query(text, text, text[], text, text) to authenticated;

-- Marcar el clic en un chip (precisión real). Solo el PRIMER clic, y solo sobre filas del propio tenant.
create or replace function public.log_sophia_click(p_id uuid, p_clicked text)
returns void language plpgsql security definer set search_path = public as $$
declare _t uuid := current_tenant();
begin
  if _t is null or p_id is null or p_clicked is null then return; end if;
  update public.sophia_query_log set clicked = left(p_clicked, 200), clicked_at = now()
  where id = p_id and tenant_id = _t and clicked is null;
end $$;
revoke all on function public.log_sophia_click(uuid, text) from public, anon;
grant execute on function public.log_sophia_click(uuid, text) to authenticated;

commit;
