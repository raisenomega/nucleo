-- CENTRO DE AYUDA R5 · Semaforo global del boton de soporte (estado en vivo de los tickets del usuario).
-- tenant_seen_at marca cuando el dueno del ticket abrio el hilo y vio la respuesta -> el boton vuelve a gris.
-- help_request_mine_summary alimenta el boton: waiting (open) -> rojo; answered sin ver -> verde parpadeante.
begin;

alter table public.help_requests add column if not exists tenant_seen_at timestamptz;

-- Resumen del estado de MIS tickets (del propio usuario en su tenant), para el semaforo del boton.
create or replace function public.help_request_mine_summary()
returns jsonb language sql stable security definer set search_path to 'public' as $$
  select jsonb_build_object(
    'waiting', count(*) filter (where status = 'open'),
    'answered_unseen', count(*) filter (
      where status = 'answered' and (tenant_seen_at is null or tenant_seen_at < updated_at))
  )
  from public.help_requests
  where tenant_id = public.current_tenant() and user_id = auth.uid();
$$;

-- Marca un ticket como visto por su dueno (al abrir el hilo). Solo el dueno en su tenant.
create or replace function public.help_request_mark_seen(p_request_id uuid)
returns void language plpgsql security definer set search_path to 'public' as $$
begin
  update public.help_requests set tenant_seen_at = now()
    where id = p_request_id and tenant_id = public.current_tenant() and user_id = auth.uid();
end $$;

revoke all on function public.help_request_mine_summary() from public, anon;
revoke all on function public.help_request_mark_seen(uuid) from public, anon;
grant execute on function public.help_request_mine_summary() to authenticated;
grant execute on function public.help_request_mark_seen(uuid) to authenticated;

commit;
