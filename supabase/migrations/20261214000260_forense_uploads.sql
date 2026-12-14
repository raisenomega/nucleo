-- 20261214000260_forense_uploads.sql
-- FF-8b: subida de planillas/documentos de respaldo del tenant en el chip Fuentes de /forense.
-- Bucket privado dedicado + tabla con RLS tenant-scoped. El AV global (trigger bucket-agnóstico
-- AFTER INSERT OR UPDATE ON storage.objects, migr ..180/..181) cubre este bucket GRATIS, sin tocar el AV.
-- Procedencia (LEY): cada fila lleva source='customer' => badge "Subido por el cliente".

-- Bucket privado: los documentos fiscales NO son públicos; se ven con signed URLs.
-- Ruta esperada: {tenant_id}/{uuid}/{archivo}.
insert into storage.buckets (id, name, public)
  values ('forense-uploads', 'forense-uploads', false)
  on conflict (id) do nothing;

-- RLS en storage.objects: la primera carpeta de la ruta debe ser el tenant del JWT (molde income_evidence).
create policy forense_uploads_tenant_insert on storage.objects
  for insert to authenticated
  with check ( bucket_id = 'forense-uploads' and (storage.foldername(name))[1] = public.current_tenant()::text );
create policy forense_uploads_tenant_select on storage.objects
  for select to authenticated
  using ( bucket_id = 'forense-uploads' and (storage.foldername(name))[1] = public.current_tenant()::text );
create policy forense_uploads_tenant_delete on storage.objects
  for delete to authenticated
  using ( bucket_id = 'forense-uploads' and (storage.foldername(name))[1] = public.current_tenant()::text );

-- Metadatos de cada archivo subido (el binario vive en storage; aquí la fila listable por el tenant).
create table if not exists public.forense_uploads (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null default public.current_tenant() references public.tenants(id),
  file_path text not null,
  file_name text not null,
  size_bytes bigint,
  period_month date,
  source text not null default 'customer' check (source in ('customer')),
  uploaded_by uuid not null default auth.uid() references auth.users(id),
  created_at timestamptz not null default now()
);
create index if not exists idx_forense_uploads_tenant on public.forense_uploads(tenant_id, created_at desc);

alter table public.forense_uploads enable row level security;
create policy forense_uploads_sel on public.forense_uploads for select to authenticated
  using (tenant_id = public.current_tenant());
create policy forense_uploads_ins on public.forense_uploads for insert to authenticated
  with check (tenant_id = public.current_tenant());
create policy forense_uploads_del on public.forense_uploads for delete to authenticated
  using (tenant_id = public.current_tenant());
