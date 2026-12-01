-- CONNECTOR HUB · catálogo — alta de 5 conectores "Próximamente" (visibles en Config→Conectores, deshabilitados).
-- Reutilizan el MISMO motor sellado (catalog/entitlement/oauth/import/record_map/reparto/procedencia/backup/GL).
-- Se construirán uno a uno más adelante (cada uno = adaptador de auth + pull + mapeo de campos). Idempotente.

insert into public.connector_catalog(key, name, category, status, icon, sort) values
  ('shopify','Shopify','commerce','soon','shopping-bag',70),
  ('square','Square','commerce','soon','square',80),
  ('belvo','Belvo','banking','soon','landmark',90),
  ('plaid','Plaid','banking','soon','landmark',100),
  ('google_workspace','Google Workspace','productivity','soon','file-spreadsheet',110)
on conflict (key) do update set name=excluded.name, category=excluded.category,
  status=excluded.status, icon=excluded.icon, sort=excluded.sort, updated_at=now();
