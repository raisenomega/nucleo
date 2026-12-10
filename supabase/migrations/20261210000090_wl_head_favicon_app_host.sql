-- I.1d — White-label head DURO (raíz del favicon/nombre filtrado):
--  (A) _public_get_landing_seo ahora devuelve 'favicon' (coalesce favicon_url, logo_url) para el <link rel=icon> SSR.
--  (B) brand_by_hostname resuelve subdominios 'app.'/'staging.' (antes solo 'www.') → en app.<tenant> ya NO cae al
--      fallback, resuelve el tenant real; y el fallback deja de emitir el literal 'Portal' (fuga de marca) → neutro.
-- Ambas CREATE OR REPLACE (sin DROP): conservan grants (no reintroducen EXECUTE a PUBLIC). Idempotente.
begin;

-- (A) favicon en el SEO SSR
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
    'favicon', coalesce(nullif(th.favicon_url,''), nullif(th.logo_url,'')),
    'canonical', _canon)
  into _r from public.tenants t
    left join public.tenant_themes th on th.tenant_id=t.id
    left join public.tenant_landing_config cfg on cfg.tenant_id=t.id
  where t.id=_t;
  return _r;
end $function$;
revoke execute on function public._public_get_landing_seo(text, text) from public;
grant execute on function public._public_get_landing_seo(text, text) to anon, authenticated;

-- (B) brand_by_hostname: strip app./staging. + fallback neutro (sin 'Portal')
create or replace function public.brand_by_hostname(_hostname text)
returns jsonb language plpgsql security definer set search_path = public, extensions as $fn$
declare _h text; _t record;
  _fallback jsonb := jsonb_build_object('display_name','','legal_name','',
    'primary_color','#1f2937','accent_color','#374151','logo_url',null,'favicon_url',null,
    'contact_phone',null,'tenant_id',null,'is_fallback',true);
begin
  _h := regexp_replace(lower(trim(coalesce(_hostname,''))), '^(www\.|app\.|staging\.)', '');   -- quita www./app./staging.

  if public._public_rate_hit('brand:'||_h) > 60 then
    return _fallback || jsonb_build_object('status','rate_limited'); end if;

  if _h in ('nucleoraisen.com','nucleo-blush.vercel.app') then
    return jsonb_build_object('display_name','NÚCLEO by raisen','legal_name','NÚCLEO by raisen',
      'primary_color','#1a1a2e','accent_color','#4a4a6a','logo_url',null,'favicon_url',null,
      'contact_phone',null,'tenant_id',null,'is_fallback',false,'is_raisen',true);
  end if;

  select t.id, t.display_name, t.legal_name, t.contact_phone,
         th.primary_color, th.accent_color, th.logo_url, th.favicon_url
    into _t from public.tenants t
    left join public.tenant_themes th on th.tenant_id = t.id
    where lower(t.primary_domain) = _h limit 1;
  if not found then return _fallback; end if;

  return jsonb_build_object(
    'tenant_id',_t.id,
    'display_name',coalesce(nullif(trim(_t.display_name),''),_t.legal_name,''),
    'legal_name',_t.legal_name,
    'primary_color',coalesce(_t.primary_color,'#1a1a2e'),
    'accent_color',coalesce(_t.accent_color,'#4a4a6a'),
    'logo_url',_t.logo_url,'favicon_url',_t.favicon_url,
    'contact_phone',_t.contact_phone,'is_fallback',false);
end $fn$;
revoke execute on function public.brand_by_hostname(text) from public;
grant execute on function public.brand_by_hostname(text) to anon, authenticated;

commit;
