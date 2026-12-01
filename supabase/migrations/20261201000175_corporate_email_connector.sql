-- Correo corporativo · tarjeta de conector SEPARADA de Google Workspace (honestidad: IMAP/SMTP del dominio propio ≠ Google).
-- Buzones del dominio del tenant (Hostinger/Zoho/cPanel/Microsoft 365) por autodetección. Reusa email_mailbox (migr172/174).
-- Sin tablas nuevas: solo registra la tarjeta en el catálogo. sort=115 → queda junto a Google Workspace (110).
begin;

insert into public.connector_catalog(key, name, category, status, icon, sort) values
  ('corporate_email','Correo corporativo','comms','built','mail',115)
on conflict (key) do update set name=excluded.name, category=excluded.category,
  status=excluded.status, icon=excluded.icon, sort=excluded.sort, updated_at=now();

commit;
