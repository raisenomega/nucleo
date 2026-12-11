-- AV-GLOBAL · AV-G1.1 — Cerrar el hueco de sobrescritura (upsert = UPDATE).
-- Spec: docs-nucleo/AV-GLOBAL-NUCLEO.md §8.5
--
-- El trigger original (..180) era AFTER INSERT: un actor podía SOBRESCRIBIR (upsert → UPDATE en
-- storage.objects) un archivo limpio con malware y saltarse el scan. Acá se extiende a
-- AFTER INSERT OR UPDATE, pero disparando en UPDATE SOLO cuando cambia el contenido
-- (new.version distinto de old.version) — así un move/rename o un toque de metadata NO re-escanea
-- ni quema cuota. El guard va DENTRO de la función (TG_OP): una cláusula WHEN en un trigger
-- INSERT OR UPDATE no puede referenciar OLD (no existe en INSERT).
--
-- El Edge storage-av-scan NO cambia (trata cualquier disparo igual).

create or replace function public._av_on_object_created()
returns trigger
language plpgsql
security definer
set search_path = public, net, vault
as $fn$
declare
  _url  text;
  _auth text;
begin
  -- UPDATE sin cambio de contenido (move / metadata): no re-escanear.
  if tg_op = 'UPDATE' and new.version is not distinct from old.version then
    return new;
  end if;
  select decrypted_secret into _url  from vault.decrypted_secrets where name = 'av_scan_url'  limit 1;
  select decrypted_secret into _auth from vault.decrypted_secrets where name = 'av_scan_auth' limit 1;
  if _url is null or _auth is null then
    return new;  -- sin config: no-op (fail-open en el disparo; el backfill G2 cubre lo no escaneado)
  end if;
  perform net.http_post(
    url     := _url,
    headers := jsonb_build_object('Content-Type', 'application/json', 'Authorization', 'Bearer ' || _auth),
    body    := jsonb_build_object('bucket_id', new.bucket_id, 'name', new.name, 'size', (new.metadata->>'size'))
  );
  return new;
exception when others then
  return new;  -- un fallo del disparo NUNCA rompe la subida del usuario
end
$fn$;

revoke execute on function public._av_on_object_created() from public, anon;

drop trigger if exists av_scan_on_upload on storage.objects;
create trigger av_scan_on_upload
  after insert or update on storage.objects
  for each row execute function public._av_on_object_created();
