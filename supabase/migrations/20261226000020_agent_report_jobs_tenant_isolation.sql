-- =====================================================================
-- R1 · agent_report_jobs (Informe de Junta) — cerrar fuga cross-tenant
-- Re-auditoría forense 2026-12-26. Policy + 3 RPCs gateaban SOLO
-- is_ceo_or_above() sin tenant_id → cualquier ceo autenticado leía/editaba/
-- borraba los informes de TODOS los tenants (vía PostgREST directo y vía RPC).
-- Fix en 3 capas (defensa en profundidad), alineado al patrón *_ceo:
--   1) revocar el acceso directo de tabla a anon/authenticated (solo-RPC).
--   2) policy agent_report_owner = (tenant_id = current_tenant()) AND is_ceo_or_above().
--   3) los 3 RPCs DEFINER (que bypasean RLS) filtran tenant_id = current_tenant().
-- La creación (start_agent_report, DEFINER) ya inserta tenant_id = current_tenant():
-- el nuevo with_check la deja pasar sin cambios.
-- =====================================================================

-- 1) Solo-RPC: quitar el surface directo de PostgREST (el front solo usa RPCs).
revoke all on public.agent_report_jobs from anon, authenticated;

-- 2) Policy tenant-scoped (defensa para cualquier acceso directo futuro).
drop policy if exists agent_report_owner on public.agent_report_jobs;
create policy agent_report_owner on public.agent_report_jobs
  for all to public
  using ((tenant_id = public.current_tenant()) and public.is_ceo_or_above())
  with check ((tenant_id = public.current_tenant()) and public.is_ceo_or_above());

-- 3) RPCs DEFINER con filtro de tenant (bypasean RLS → el filtro va en el body).
create or replace function public.list_agent_reports(p_limit integer DEFAULT 20)
 returns jsonb language plpgsql security definer set search_path to 'public'
as $function$
declare _res jsonb;
begin
  if not public.is_ceo_or_above() then raise exception 'NOT_AUTHORIZED'; end if;
  select coalesce(jsonb_agg(jsonb_build_object('id', id, 'title', title, 'status', status,
    'created_at', created_at) order by created_at desc), '[]'::jsonb)
  into _res from (select * from public.agent_report_jobs where tenant_id = public.current_tenant()
                  order by created_at desc limit greatest(1, p_limit)) j;
  return _res;
end $function$;

create or replace function public.get_agent_report(p_id uuid)
 returns jsonb language plpgsql security definer set search_path to 'public'
as $function$
declare _res jsonb;
begin
  if not public.is_ceo_or_above() then raise exception 'NOT_AUTHORIZED'; end if;
  select jsonb_build_object('id', id, 'title', title, 'mesas', mesas, 'status', status,
    'items', items, 'consolidated_md', consolidated_md, 'created_at', created_at, 'updated_at', updated_at)
  into _res from public.agent_report_jobs where id = p_id and tenant_id = public.current_tenant();
  return coalesce(_res, '{}'::jsonb);
end $function$;

create or replace function public.patch_agent_report(p_id uuid, p_items jsonb DEFAULT NULL::jsonb, p_status text DEFAULT NULL::text, p_consolidated_md text DEFAULT NULL::text)
 returns void language plpgsql security definer set search_path to 'public'
as $function$
begin
  if not public.is_ceo_or_above() then raise exception 'NOT_AUTHORIZED'; end if;
  update public.agent_report_jobs set
    items = coalesce(p_items, items), status = coalesce(p_status, status),
    consolidated_md = coalesce(p_consolidated_md, consolidated_md), updated_at = now()
  where id = p_id and tenant_id = public.current_tenant();
end $function$;
