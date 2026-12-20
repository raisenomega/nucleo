-- Slice "Quiénes somos" editable: columnas about_* en tenant_landing_config.
-- Bilingüe (ES + _en); imagen cuadrada. Nullable: vacío => la landing Moderno cae al contenido de ejemplo.
-- No toca RLS (tabla existente, ya protegida por tenant) ni el RPC (viajan por to_jsonb(c); swap ES/EN en el front).
alter table public.tenant_landing_config
  add column if not exists about_title      text,
  add column if not exists about_title_en   text,
  add column if not exists about_text        text,
  add column if not exists about_text_en     text,
  add column if not exists about_image_url   text;
