-- AV-GLOBAL · AV-G1 — Escaneo antivirus disparado a nivel storage (bucket-agnóstico).
-- Spec: docs-nucleo/AV-GLOBAL-NUCLEO.md
--
-- Trigger AFTER INSERT on storage.objects -> net.http_post ASÍNCRONO al Edge `storage-av-scan`.
-- NO bloquea la subida (fire-and-forget). El Edge descarga el objeto, lo escanea (Cloudmersive)
-- y, si es malware DEFINITIVO, lo pone en cuarentena (borra objeto) + registra guardian_events.
--
-- Cubre los 10 buckets vivos y CUALQUIER bucket futuro (sin allowlist de buckets) — incl. el
-- futuro paperclip del portal del cliente. Imposible de bypassear por API directa: se escucha
-- el destino (storage), no el origen (UI / landing / portal / anónimo / curl).
--
-- Config en Vault (el dueño la guarda 1 vez; ver mensaje de entrega):
--   vault secret name='av_scan_url'  = https://<ref>.supabase.co/functions/v1/storage-av-scan
--   vault secret name='av_scan_auth' = <service_role key>  (= bearer que exige el edge)
--
-- NOTA fail-safe: el DISPARO es fail-open (si falta config o falla, NO rompe la subida — mismo
-- estado que hoy). El VEREDICTO es fail-safe en el edge (cuarentena ante malware definitivo).
-- pg_net async se eligió para no bloquear la subida; si pg_net no estuviera disponible en el
-- proyecto, se pivota a cola + pg_cron + http() síncrono (ver doc §4, pendiente solo si falla).

create extension if not exists pg_net;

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
  after insert on storage.objects
  for each row execute function public._av_on_object_created();
