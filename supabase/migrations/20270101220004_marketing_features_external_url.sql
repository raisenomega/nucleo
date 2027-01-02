-- DIR-Landing-1 · Columna opcional para que un módulo de la landing enlace a una URL externa.
alter table public.marketing_features add column if not exists external_url text;
