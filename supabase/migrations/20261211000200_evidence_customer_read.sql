-- 200 · Portal R3 — el cliente puede LEER la evidencia (fotos) de SUS propias paradas de ruta.
-- ADITIVO: no toca las policies de staff del bucket `evidence`. Acota por el mismo criterio que
-- `rs_customer_select` (teléfono normalizado del perfil del cliente = teléfono de la parada), uniendo
-- el stop_id embebido en el path de Storage: {tenant}/routes/{route}/{stop}/{phase}_{uuid}.jpg.
-- Solo SELECT. No permite insertar/borrar. Si no hay match, deniega (fail-safe).

drop policy if exists evidence_customer_select on storage.objects;
create policy evidence_customer_select on storage.objects for select to authenticated
using (
  bucket_id = 'evidence'
  and (storage.foldername(name))[2] = 'routes'
  and exists (
    select 1
    from public.route_stops rs
    join public.customer_profiles cp
      on cp.user_id = auth.uid()
     and cp.tenant_id = rs.tenant_id
     and nullif(regexp_replace(coalesce(cp.phone, ''), '\D', '', 'g'), '') is not null
     and regexp_replace(coalesce(cp.phone, ''), '\D', '', 'g') = regexp_replace(coalesce(rs.phone, ''), '\D', '', 'g')
    where rs.id::text = (storage.foldername(name))[4]
      and rs.deleted_at is null
  )
);
