-- A-extra — "Tomar ticket": permitir que un agente con support.edit se AUTO-ASIGNE un ticket.
-- La policy ticket_upd solo deja reasignar a COO+ (o al ya asignado), así que el botón moría en silencio
-- para un agente normal. Este RPC DEFINER cierra el hueco de forma sellada: solo support.edit del mismo
-- tenant; toma el ticket si está libre o ya es suyo; un ticket de otro solo lo mueve COO+.
create or replace function public.claim_ticket(p_ticket_id uuid)
returns jsonb language plpgsql security definer set search_path = public as $$
declare _t public.support_tickets; _tid uuid := public.current_tenant();
begin
  if not public.can_access_module('support', 'edit') then return jsonb_build_object('ok', false, 'code', 'forbidden'); end if;
  select * into _t from public.support_tickets where id = p_ticket_id and tenant_id = _tid;
  if not found then return jsonb_build_object('ok', false, 'code', 'not_found'); end if;
  if _t.assigned_to is not null and _t.assigned_to <> auth.uid() and not public.is_coo_or_above() then
    return jsonb_build_object('ok', false, 'code', 'taken');
  end if;
  update public.support_tickets set assigned_to = auth.uid() where id = p_ticket_id;
  return jsonb_build_object('ok', true);
end $$;
revoke execute on function public.claim_ticket(uuid) from public, anon;
grant execute on function public.claim_ticket(uuid) to authenticated;
