-- T&C automáticos para TODO tenant/item (decisión del dueño 2026-11-25):
--  · Zafacones Ramos = sus T&C reales reforzados (ya aplicados por migr 82/83).
--  · demo@nucleo.com + CUALQUIER tenant nuevo = PLANTILLA GENÉRICA con NOTA HONESTA (no sería honesto ni legal
--    darle a otro negocio el contrato de Zafacones; la plantilla le dice que debe personalizarla antes de LIVE).
--  · Todo FORM nuevo (producto/servicio/paquete, de cualquier tenant) nace con T&C automáticamente.
--
-- Mecánica: maestro por-tenant en tenant_payment_config.default_order_terms_es/en + trigger BEFORE INSERT en
-- tenant_order_forms que rellena terms null/placeholder con coalesce(maestro del tenant, plantilla genérica
-- honesta). Universal (cualquier vía de creación), sin tocar el OrderModal (ya renderiza FormTermsBlock).

-- (1) Maestro por-tenant.
alter table public.tenant_payment_config add column if not exists default_order_terms_es text;
alter table public.tenant_payment_config add column if not exists default_order_terms_en text;

-- (2) Plantilla genérica CON nota honesta (fallback para tenants sin maestro). Business-agnóstica.
create or replace function public._generic_order_terms_es() returns text language sql immutable as $fn$
select $t$⚠️ PLANTILLA GENÉRICA — PERSONALÍZALA ANTES DE OPERAR EN VIVO
Estos Términos y Condiciones son una PLANTILLA GENÉRICA provista como punto de partida. La empresa que ofrece este servicio o producto ("la Empresa") debe revisarlos, adaptarlos a su operación y jurisdicción, y reemplazarlos por sus propios términos legales antes de aceptar pagos reales. Esta plantilla NO constituye asesoría legal.

1. OBJETO. La Empresa prestará el servicio o entregará el producto seleccionado por el Cliente, conforme a lo mostrado en el resumen de su pedido.
2. OBLIGACIONES DEL CLIENTE. El Cliente declara contar con la autorización necesaria y proveer información veraz y completa antes del servicio o entrega.
3. PAGO. El precio es el mostrado en el resumen del pedido. Para servicios recurrentes, el Cliente autoriza el cobro automático en la frecuencia elegida hasta su cancelación.
4. LIMITACIÓN DE RESPONSABILIDAD. En la máxima medida permitida por la ley aplicable, la responsabilidad de la Empresa no excederá el monto efectivamente pagado por este pedido. La Empresa no responde por daños indirectos, incidentales o consecuentes.
5. CANCELACIÓN Y DISPUTAS. Las condiciones de cancelación y la resolución de disputas se regirán por la política de la Empresa y la ley aplicable de su jurisdicción.
6. ACEPTACIÓN. Al marcar la casilla de aceptación y proceder al pago, el Cliente acepta estos términos; se conservará un registro digital (fecha, hora, IP) como constancia.

[La Empresa debe completar y personalizar estos términos antes de ir a producción.]$t$;
$fn$;

create or replace function public._generic_order_terms_en() returns text language sql immutable as $fn$
select $t$⚠️ GENERIC TEMPLATE — CUSTOMIZE BEFORE GOING LIVE
These Terms and Conditions are a GENERIC TEMPLATE provided as a starting point. The business offering this service or product ("the Company") must review, adapt them to its operation and jurisdiction, and replace them with its own legal terms before accepting real payments. This template does NOT constitute legal advice.

1. SCOPE. The Company will provide the service or deliver the product selected by the Customer, as shown in the order summary.
2. CUSTOMER OBLIGATIONS. The Customer represents having the necessary authorization and providing truthful, complete information before the service or delivery.
3. PAYMENT. The price is the one shown in the order summary. For recurring services, the Customer authorizes automatic charging at the chosen frequency until cancellation.
4. LIMITATION OF LIABILITY. To the maximum extent permitted by applicable law, the Company's liability shall not exceed the amount actually paid for this order. The Company is not liable for indirect, incidental, or consequential damages.
5. CANCELLATION AND DISPUTES. Cancellation conditions and dispute resolution are governed by the Company's policy and the applicable law of its jurisdiction.
6. ACCEPTANCE. By checking the acceptance box and proceeding to payment, the Customer accepts these terms; a digital record (date, time, IP) will be kept as proof.

[The Company must complete and customize these terms before going to production.]$t$;
$fn$;

-- (3) Trigger: todo form nuevo nace con T&C = maestro del tenant, o la plantilla genérica honesta.
create or replace function public._default_form_terms() returns trigger language plpgsql
 security definer set search_path to 'public' as $fn$
declare _mes text; _men text;
begin
  if NEW.terms_es is null or NEW.terms_es ~ '^(PENDIENTE_|PENDING_)' then
    select default_order_terms_es, default_order_terms_en into _mes, _men
      from public.tenant_payment_config where tenant_id = NEW.tenant_id;
    NEW.terms_es := coalesce(nullif(_mes,''), public._generic_order_terms_es());
    NEW.terms_en := coalesce(nullif(_men,''), public._generic_order_terms_en());
  end if;
  return NEW;
end $fn$;
drop trigger if exists trg_default_form_terms on public.tenant_order_forms;
create trigger trg_default_form_terms before insert on public.tenant_order_forms
  for each row execute function public._default_form_terms();

-- (4) Maestro de Zafacones = su T&C general real (lo copiamos de un form que migr 83 ya seteó, para no duplicar
--     el texto legal largo; migr 83 corre antes). Se toma de "Suscripción Regular" (lleva el maestro general,
--     no la versión específica de Hydro-Jet).
update public.tenant_payment_config set
  default_order_terms_es = (select terms_es from public.tenant_order_forms
     where tenant_id='61205cb9-1418-4bfa-a029-bbb44d4e4310' and name='Suscripción Regular'
       and terms_es is not null and terms_es not like 'PENDIENTE_%' limit 1),
  default_order_terms_en = (select terms_en from public.tenant_order_forms
     where tenant_id='61205cb9-1418-4bfa-a029-bbb44d4e4310' and name='Suscripción Regular'
       and terms_en is not null and terms_en not like 'PENDING_%' limit 1),
  updated_at = now()
where tenant_id = '61205cb9-1418-4bfa-a029-bbb44d4e4310';

-- (5) Backfill: forms de OTROS tenants (incl. demo@nucleo.com) con placeholder/null → plantilla genérica honesta.
update public.tenant_order_forms set
  terms_es = public._generic_order_terms_es(), terms_en = public._generic_order_terms_en(), updated_at = now()
where tenant_id <> '61205cb9-1418-4bfa-a029-bbb44d4e4310'
  and (terms_es is null or terms_es like 'PENDIENTE_%' or terms_es like 'PENDING_%');
