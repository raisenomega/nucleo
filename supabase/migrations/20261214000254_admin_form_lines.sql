-- FF-11a.1a · RPC admin para curar la ESTRUCTURA global de formularios (official_form_lines) sin SQL ni deploy.
-- Calco de admin_upsert_official_form: SECURITY DEFINER + guard is_superadmin() + revoke public/anon. Las líneas
-- se escriben GLOBAL (tenant_id NULL) → sirven a TODOS los tenants por RLS. Legal-first: el super-admin cura lo
-- que leyó del PDF oficial. Motor sellado intacto (no se toca). Incluye: alta/edición de línea, borrado, carga en
-- bloque (JSON, idempotente por el índice único global) y set de entidades aplicables.

-- (1) Alta/edición de una línea global
create or replace function public.admin_upsert_form_line(
  p_id uuid, p_form_code text, p_revision text, p_fiscal_year int, p_parte text, p_line_no text, p_label text,
  p_block text default null, p_requires_aup boolean default false, p_requires_informativa boolean default false,
  p_kind text default null, p_sort int default 0) returns uuid
language plpgsql security definer set search_path = public as $$
declare _id uuid;
begin
  if not public.is_superadmin() then raise exception 'NOT_AUTHORIZED'; end if;
  if p_id is null then
    insert into public.official_form_lines (form_code, revision, fiscal_year, parte, block, line_no, label, requires_aup, requires_informativa, kind, sort)
    values (p_form_code, p_revision, p_fiscal_year, p_parte, p_block, p_line_no, p_label, p_requires_aup, p_requires_informativa, p_kind, p_sort)
    on conflict (form_code, fiscal_year, parte, line_no) where tenant_id is null
    do update set revision = excluded.revision, block = excluded.block, label = excluded.label,
      requires_aup = excluded.requires_aup, requires_informativa = excluded.requires_informativa, kind = excluded.kind, sort = excluded.sort
    returning id into _id;
  else
    update public.official_form_lines set form_code = p_form_code, revision = p_revision, fiscal_year = p_fiscal_year,
      parte = p_parte, block = p_block, line_no = p_line_no, label = p_label, requires_aup = p_requires_aup,
      requires_informativa = p_requires_informativa, kind = p_kind, sort = p_sort
    where id = p_id and tenant_id is null returning id into _id;
  end if;
  return _id;
end; $$;
revoke all on function public.admin_upsert_form_line(uuid,text,text,int,text,text,text,text,boolean,boolean,text,int) from public, anon;
grant execute on function public.admin_upsert_form_line(uuid,text,text,int,text,text,text,text,boolean,boolean,text,int) to authenticated;

-- (2) Borrado de una línea global
create or replace function public.admin_delete_form_line(p_id uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_superadmin() then raise exception 'NOT_AUTHORIZED'; end if;
  delete from public.official_form_lines where id = p_id and tenant_id is null;
end; $$;
revoke all on function public.admin_delete_form_line(uuid) from public, anon;
grant execute on function public.admin_delete_form_line(uuid) to authenticated;

-- (3) Carga en bloque (JSON): array de {parte, line_no, label, block?, requires_aup?, requires_informativa?, kind?, sort?}
create or replace function public.admin_bulk_upsert_form_lines(
  p_form_code text, p_revision text, p_fiscal_year int, p_lines jsonb) returns int
language plpgsql security definer set search_path = public as $$
declare _n int := 0;
begin
  if not public.is_superadmin() then raise exception 'NOT_AUTHORIZED'; end if;
  insert into public.official_form_lines (form_code, revision, fiscal_year, parte, block, line_no, label, requires_aup, requires_informativa, kind, sort)
  select p_form_code, p_revision, p_fiscal_year, e->>'parte', e->>'block', e->>'line_no', e->>'label',
    coalesce((e->>'requires_aup')::boolean, false), coalesce((e->>'requires_informativa')::boolean, false),
    e->>'kind', coalesce((e->>'sort')::int, 0)
  from jsonb_array_elements(p_lines) as e
  on conflict (form_code, fiscal_year, parte, line_no) where tenant_id is null
  do update set revision = excluded.revision, block = excluded.block, label = excluded.label,
    requires_aup = excluded.requires_aup, requires_informativa = excluded.requires_informativa, kind = excluded.kind, sort = excluded.sort;
  get diagnostics _n = row_count;
  return _n;
end; $$;
revoke all on function public.admin_bulk_upsert_form_lines(text,text,int,jsonb) from public, anon;
grant execute on function public.admin_bulk_upsert_form_lines(text,text,int,jsonb) to authenticated;

-- (4) Curar a qué entidades aplica la forma (null/vacío = aplica a todas)
create or replace function public.admin_set_form_entities(p_form_id uuid, p_entity_types text[]) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_superadmin() then raise exception 'NOT_AUTHORIZED'; end if;
  update public.official_forms
    set applies_entity_types = case when p_entity_types is null or cardinality(p_entity_types) = 0 then null else p_entity_types end
  where id = p_form_id;
end; $$;
revoke all on function public.admin_set_form_entities(uuid, text[]) from public, anon;
grant execute on function public.admin_set_form_entities(uuid, text[]) to authenticated;
