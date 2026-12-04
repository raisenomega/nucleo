-- CENTRO DE AYUDA R7 · Semaforo por fila. help_request_list ahora devuelve `unseen` para que la fila
-- del tenant parpadee verde cuando llego respuesta sin ver (answered y tenant_seen_at < updated_at).
-- Solo CREATE OR REPLACE (no cambia schema ni grants). El rojo (open) y el verde admin salen de `status`.
begin;

create or replace function public.help_request_list()
returns jsonb language sql stable security definer set search_path to 'public' as $$
  select coalesce(jsonb_agg(jsonb_build_object(
      'id', id, 'kind', kind, 'subject', subject, 'status', status, 'created_at', created_at,
      'unseen', (status = 'answered' and (tenant_seen_at is null or tenant_seen_at < updated_at))
    ) order by created_at desc), '[]'::jsonb)
  from public.help_requests
  where tenant_id = public.current_tenant() and user_id = auth.uid();
$$;

commit;
