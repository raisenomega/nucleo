-- STRIPE-GLOBAL R5 (opción B — candado suave) — Plantilla de T&C por defecto (plataforma, tenant-agnóstico).
-- SSOT: docs-nucleo/STRIPE-GLOBAL-NUCLEO.md (R5). El dueño aplica.
--
-- CONTEXTO: la deuda de contenido ya está saldada (los 6 forms vivos tienen T&C reales; cero placeholders).
-- Esto es PREVENTIVO: que ningún form NUEVO nazca en blanco y que el tenant sepa que debe poner los suyos.
-- Candado SUAVE elegido por el dueño: NO bloquea el checkout; solo rellena un borrador base + (en UI) un banner.
--
-- DISEÑO: trigger BEFORE INSERT. Si un form nace sin términos (null/vacío/placeholder), se rellena con un
-- borrador base honesto y bilingüe que EMPIEZA con 'PENDIENTE_'/'PENDING_'. OrderModal ya ignora los términos
-- con ese prefijo -> el CLIENTE no ve términos falsos; el tenant ve el borrador en su panel y lo reemplaza.
-- NO toca forms existentes (solo dispara en INSERT; los vivos ya tienen términos reales).

create or replace function public._order_form_default_terms()
 returns trigger language plpgsql set search_path to 'public'
as $fn$
begin
  if new.terms_es is null or btrim(new.terms_es) = '' or new.terms_es ~ '^(PENDIENTE_|PENDING_)' then
    new.terms_es := E'PENDIENTE_PLANTILLA_BASE\n\n'
      || E'Estos son términos y condiciones BASE provistos como punto de partida. NO son los términos '
      || E'definitivos de tu negocio: revísalos, adáptalos a tu servicio y consúltalos con tu asesor legal '
      || E'ANTES de vender. Mientras empiecen con esta marca, el cliente NO los verá en el checkout.\n\n'
      || E'Unos buenos términos de servicio cubren:\n'
      || E'- Qué incluye el servicio y qué no.\n'
      || E'- Precio, forma de pago y política de reembolsos/cancelaciones.\n'
      || E'- Responsabilidades del cliente y del negocio.\n'
      || E'- Límite de responsabilidad y relevo.\n'
      || E'- Ley aplicable y resolución de disputas.\n'
      || E'- Aceptación electrónica del cliente al comprar.\n\n'
      || E'Reemplaza este texto por los términos reales de tu negocio y guarda. Al hacerlo, el aviso desaparece '
      || E'y tus términos se mostrarán al cliente.';
  end if;
  if new.terms_en is null or btrim(new.terms_en) = '' or new.terms_en ~ '^(PENDIENTE_|PENDING_)' then
    new.terms_en := E'PENDING_BASE_TEMPLATE\n\n'
      || E'These are BASE terms and conditions provided as a starting point. They are NOT your business''s '
      || E'final terms: review them, tailor them to your service, and consult your legal advisor BEFORE '
      || E'selling. While they start with this marker, the customer will NOT see them at checkout.\n\n'
      || E'Good service terms cover:\n'
      || E'- What the service includes and excludes.\n'
      || E'- Price, payment method and refund/cancellation policy.\n'
      || E'- Customer and business responsibilities.\n'
      || E'- Limitation of liability and release.\n'
      || E'- Governing law and dispute resolution.\n'
      || E'- Customer electronic acceptance at purchase.\n\n'
      || E'Replace this text with your business''s real terms and save. Once you do, this notice disappears '
      || E'and your terms are shown to the customer.';
  end if;
  return new;
end $fn$;

drop trigger if exists trg_order_form_default_terms on public.tenant_order_forms;
create trigger trg_order_form_default_terms
  before insert on public.tenant_order_forms
  for each row execute function public._order_form_default_terms();
