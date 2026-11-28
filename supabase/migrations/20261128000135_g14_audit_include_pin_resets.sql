-- G14 / Bitácora honesta: que la ACCIÓN del CEO de aprobar o rechazar un reset de PIN quede también
-- como una fila en la Bitácora de Contabilidad (el pedido se sigue gestionando en el tab Equipo).
-- get_accounting_audit filtraba sólo action='accounting_access'; ahora incluye además
-- pin_reset_approved / pin_reset_denied (ya se escriben en audit_log desde resolve_pin_reset, migr 134)
-- y devuelve `action` + `detail` (new_values) para que la UI etiquete la fila honestamente.
-- Cambia el tipo de retorno → DROP + CREATE.

begin;

drop function if exists public.get_accounting_audit(integer);

create or replace function public.get_accounting_audit(p_limit integer default 100)
 returns table(created_at timestamptz, user_id uuid, user_name text, action text,
               entity_type text, reason text, purpose text, detail jsonb)
 language sql stable security definer set search_path to 'public' as $function$
  select a.created_at, a.user_id, p.full_name, a.action, a.entity_type,
         a.new_values->>'reason', a.new_values->>'purpose', a.new_values
  from public.audit_log a left join public.profiles p on p.id = a.user_id
  where a.tenant_id = public.current_tenant() and public.is_ceo_or_above()
    and a.action in ('accounting_access','pin_reset_approved','pin_reset_denied')
  order by a.created_at desc
  limit greatest(1, least(coalesce(p_limit,100), 500));
$function$;

revoke all on function public.get_accounting_audit(integer) from public;
grant execute on function public.get_accounting_audit(integer) to authenticated;

commit;
