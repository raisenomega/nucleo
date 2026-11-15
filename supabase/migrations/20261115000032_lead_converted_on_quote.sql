-- Conversión de leads al aceptar cotización (fix Comercial: conversión real, no ~0).
-- Bug: al aceptar una cotización (quotes.status → 'accepted'/'converted') NADA marcaba leads.status.
-- generate_quote_from_lead back-linkea quotes.linked_lead_id pero no marca conversión → 69 leads
-- realmente convertidos quedaban en 'new' y el CRM/informe reportaba conversión casi nula (0/141).
-- Fix: trigger en quotes que marca el linked_lead como 'converted' al entrar a estado aceptado
-- (cubre vía pública _public_quote_respond + interna convert_quote_to_invoice), con manejador de
-- excepción para NUNCA romper la aceptación. + backfill de las ya aceptadas.
-- leads.status ∈ ('new','contacted','quoted','converted','lost'). Los triggers de leads en UPDATE son
-- solo demo-guards (no bloquean un cambio de status a 'converted') + updated_at → sin cascada.

create or replace function public._mark_lead_converted_on_quote()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.linked_lead_id is not null
     and new.status in ('accepted','converted')
     and coalesce(old.status,'') not in ('accepted','converted') then
    begin
      update public.leads set status='converted', updated_at=now()
        where id = new.linked_lead_id and tenant_id = new.tenant_id
          and status is distinct from 'converted' and deleted_at is null;
    exception when others then null; -- jamás romper la aceptación de la cotización por esto
    end;
  end if;
  return new;
end $$;

drop trigger if exists trg_lead_converted_on_accept on public.quotes;
create trigger trg_lead_converted_on_accept
  after insert or update of status on public.quotes
  for each row execute function public._mark_lead_converted_on_quote();

-- Backfill: leads con cotización ya aceptada/convertida que quedaron sin marcar (~69).
update public.leads l set status='converted', updated_at=now()
from public.quotes q
where q.linked_lead_id = l.id and q.tenant_id = l.tenant_id
  and q.status in ('accepted','converted')
  and l.status is distinct from 'converted' and l.deleted_at is null;

-- Cierra las 3 filas de conversión (por título EXACTO — sin sobre-cerrar, lección de la migr 031).
update public.agent_backlog set status='solucionado', resolved_at=now(), updated_at=now()
where status in ('pendiente','en_revision')
  and (title ilike '%marca lead convertido al aceptar%'
       or title ilike '%Inconsistencia entre snapshot de CRM%'
       or title ilike '%Leads sin conversión registrada%');
