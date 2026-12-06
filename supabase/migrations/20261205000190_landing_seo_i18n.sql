-- LANDING i18n · Fase G1 — SEO <head> server-side por locale.
-- El RPC SSR _public_get_landing_seo era mono-idioma (ES). Ahora _lang-aware con fallback a ES:
-- si _lang='en' usa meta_*_en (y cae a hero_subtitle_en) antes de caer al ES. +2 columnas _en en config.
begin;

-- (1) Gemelos EN del SEO del home (los de producto/servicio/paquete ya existen desde C/D).
alter table public.tenant_landing_config add column if not exists meta_title_en text;
alter table public.tenant_landing_config add column if not exists meta_description_en text;

-- (2) RPC SEO _lang-aware (firma pasa de (text) a (text,text)). Mantiene image/canonical. Default 'es'.
drop function if exists public._public_get_landing_seo(text);
create or replace function public._public_get_landing_seo(_hostname text, _lang text default 'es')
 returns jsonb language plpgsql stable security definer set search_path to 'public'
as $function$
declare _t uuid; _r jsonb; _canon text;
begin
  _t := public._landing_resolve_tenant(_hostname);
  if _t is null then return jsonb_build_object('status','none'); end if;
  _canon := 'https://www.' || regexp_replace(lower(_hostname), '^(www\.|app\.|staging\.)', '') || '/';
  select jsonb_build_object('status','ok',
    'title', case when _lang='en'
      then coalesce(nullif(trim(cfg.meta_title_en),''), nullif(trim(cfg.meta_title),''), nullif(trim(t.display_name),''), t.legal_name)
      else coalesce(nullif(trim(cfg.meta_title),''), nullif(trim(t.display_name),''), t.legal_name) end,
    'description', case when _lang='en'
      then coalesce(nullif(trim(cfg.meta_description_en),''), nullif(trim(cfg.meta_description),''),
        nullif(trim(cfg.hero_subtitle_en),''), nullif(trim(cfg.hero_subtitle),''),
        'Professional service. Get a quote online and schedule your visit.')
      else coalesce(nullif(trim(cfg.meta_description),''), nullif(trim(cfg.hero_subtitle),''),
        'Servicio profesional. Cotiza en línea y coordina tu visita.') end,
    'image', coalesce(nullif(cfg.meta_og_image_url,''), th.logo_url),
    'canonical', _canon)
  into _r from public.tenants t
    left join public.tenant_themes th on th.tenant_id=t.id
    left join public.tenant_landing_config cfg on cfg.tenant_id=t.id
  where t.id=_t;
  return _r;
end $function$;
revoke execute on function public._public_get_landing_seo(text, text) from public;
grant execute on function public._public_get_landing_seo(text, text) to anon, authenticated;

commit;
