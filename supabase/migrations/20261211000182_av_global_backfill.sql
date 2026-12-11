-- AV-GLOBAL · AV-G2 — Backfill de objetos pre-existentes.
-- Spec: docs-nucleo/AV-GLOBAL-NUCLEO.md §6 (AV-G2)
--
-- El trigger (..180/..181) solo ve INSERT/UPDATE nuevos. Los ~1856 objetos que YA estaban en los
-- 10 buckets antes del trigger nunca se escanearon. Esta rebanada los barre UNA vez, por lotes,
-- respetando la cuota Cloudmersive (10k/mes): ledger idempotente + drenado por pg_cron que se
-- auto-desagenda al vaciar. Reusa el MISMO edge storage-av-scan (no cambia nada del edge).

-- 1) Ledger (tenant_id por invariante; acceso solo privilegiado — tabla de ops, no tenant-facing)
create table if not exists public.av_scan_backfill (
  bucket_id     text not null,
  name          text not null,
  tenant_id     uuid,
  size          bigint,
  status        text not null default 'pending' check (status in ('pending','dispatched','skipped')),
  enqueued_at   timestamptz not null default now(),
  dispatched_at timestamptz,
  primary key (bucket_id, name)
);
alter table public.av_scan_backfill enable row level security;  -- sin policy: solo service_role/superadmin (bypass)
create index if not exists idx_av_backfill_pending on public.av_scan_backfill (enqueued_at) where status = 'pending';

-- 2) Seed: snapshot idempotente de lo que ya existe (tenant_id = primer segmento del path si es UUID)
insert into public.av_scan_backfill (bucket_id, name, tenant_id, size)
select o.bucket_id, o.name,
       case when split_part(o.name, '/', 1) ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
            then split_part(o.name, '/', 1)::uuid else null end,
       nullif(o.metadata->>'size', '')::bigint
from storage.objects o
on conflict (bucket_id, name) do nothing;

-- 3) Drenar N pendientes: despacha al edge vía net.http_post (igual que el trigger) y marca dispatched.
create or replace function public._av_backfill_tick(_batch int default 100)
returns int
language plpgsql
security definer
set search_path = public, net, vault, cron
as $fn$
declare
  _url  text;
  _auth text;
  _r    record;
  _n    int := 0;
begin
  select decrypted_secret into _url  from vault.decrypted_secrets where name = 'av_scan_url'  limit 1;
  select decrypted_secret into _auth from vault.decrypted_secrets where name = 'av_scan_auth' limit 1;
  if _url is null or _auth is null then return 0; end if;
  for _r in
    select bucket_id, name, size from public.av_scan_backfill
    where status = 'pending' order by enqueued_at limit greatest(_batch, 1)
    for update skip locked
  loop
    perform net.http_post(
      url     := _url,
      headers := jsonb_build_object('Content-Type', 'application/json', 'Authorization', 'Bearer ' || _auth),
      body    := jsonb_build_object('bucket_id', _r.bucket_id, 'name', _r.name, 'size', _r.size::text)
    );
    update public.av_scan_backfill set status = 'dispatched', dispatched_at = now()
      where bucket_id = _r.bucket_id and name = _r.name;
    _n := _n + 1;
  end loop;
  -- Terminó: se auto-desagenda (no deja cron corriendo para siempre).
  if not exists (select 1 from public.av_scan_backfill where status = 'pending')
     and exists (select 1 from cron.job where jobname = 'av-backfill') then
    perform cron.unschedule('av-backfill');
  end if;
  return _n;
end
$fn$;
revoke execute on function public._av_backfill_tick(int) from public, anon;

-- 4) Agenda: 100 cada 2 min (~38 min para 1856); se auto-desagenda al vaciar.
select cron.schedule('av-backfill', '*/2 * * * *', $$select public._av_backfill_tick(100)$$);
