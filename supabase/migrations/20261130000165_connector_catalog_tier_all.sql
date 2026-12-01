-- CONNECTOR HUB · catálogo — alta de TODOS los conectores del roadmap (Tiers 1-4 + nómina) como "Próximamente".
-- Visibles en Config→Conectores (deshabilitados), reutilizan el MISMO motor sellado. Se construyen uno a uno.
-- Orden de construcción acordado con el dueño: Zoho Books → Google Workspace → Shopify → (resto). Idempotente.

insert into public.connector_catalog(key, name, category, status, icon, sort) values
  ('hubspot','HubSpot','crm','soon','users',120),
  ('pipedrive','Pipedrive','crm','soon','users',130),
  ('zoho_crm','Zoho CRM','crm','soon','users',140),
  ('mailchimp','Mailchimp','marketing','soon','mail',150),
  ('brevo','Brevo','marketing','soon','mail',160),
  ('whatsapp','WhatsApp Business','comms','soon','message-circle',170),
  ('twilio','Twilio','comms','soon','message-circle',180),
  ('mercadolibre','MercadoLibre','commerce','soon','shopping-bag',190),
  ('woocommerce','WooCommerce','commerce','soon','shopping-bag',200),
  ('mercadopago','MercadoPago','payments','soon','credit-card',210),
  ('ath_movil','ATH Móvil','payments','soon','credit-card',220),
  ('gusto','Gusto','payroll','soon','users',230),
  ('adp','ADP','payroll','soon','users',240)
on conflict (key) do update set name=excluded.name, category=excluded.category,
  status=excluded.status, icon=excluded.icon, sort=excluded.sort, updated_at=now();
