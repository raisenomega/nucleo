-- Arco 7 · Rodajas 4-5 — Registro de acceso a Contabilidad + lectura de la bitácora.
-- log_accounting_access: lo escribe el candado al desbloquear (reusa audit_log). get_accounting_audit: lectura
-- CEO+ con el nombre de quien accedió. Additivo. Aplicada a prod por el owner (dashboard) 2026-11-12; verificada.
create or replace function public.log_accounting_access(p_entity text, p_reason text, p_purpose text)
 returns void language sql security definer set search_path to 'public' as $function$
  insert into public.audit_log (tenant_id, user_id, action, entity_type, new_values, risk_level)
  values (public.current_tenant(), auth.uid(), 'accounting_access', coalesce(p_entity,'accounting'),
          jsonb_build_object('reason', p_reason, 'purpose', p_purpose), 'high');
$function$;
grant execute on function public.log_accounting_access(text,text,text) to authenticated;

create or replace function public.get_accounting_audit(p_limit int default 100)
 returns table (created_at timestamptz, user_id uuid, user_name text, entity_type text, reason text, purpose text)
 language sql stable security definer set search_path to 'public' as $function$
  select a.created_at, a.user_id, p.full_name, a.entity_type,
         a.new_values->>'reason', a.new_values->>'purpose'
  from public.audit_log a left join public.profiles p on p.id = a.user_id
  where a.tenant_id = public.current_tenant() and a.action = 'accounting_access' and public.is_ceo_or_above()
  order by a.created_at desc limit greatest(1, least(coalesce(p_limit,100), 500));
$function$;
grant execute on function public.get_accounting_audit(int) to authenticated;
