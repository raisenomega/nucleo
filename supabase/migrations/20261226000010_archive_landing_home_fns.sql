-- =====================================================================
-- E5 / #5 · Archivar paridad DB->repo de las RPC de landing home
-- Auditoria forense Editor web 2026-12-26.
--
-- `_landing_home_core` y `_panel_get_landing_home` viven en la BD pero NO
-- existian en ninguna migracion (se entregaron como SQL pegado). Este archivo
-- restaura la paridad/provenance con la DEFINICION VIVA EXACTA (pg_get_functiondef)
-- + los GRANTS vivos explicitos (sin esto, un CREATE OR REPLACE en DB fresca
-- dejaria EXECUTE a PUBLIC por defecto -> gotcha-drop-create-public-grant).
--
-- Sobre la BD actual es un NO-OP funcional (la def es identica a la viva); su
-- valor es reproducibilidad (disaster recovery / clon limpio).
-- =====================================================================

CREATE OR REPLACE FUNCTION public._landing_home_core(_t uuid, _lang text DEFAULT 'es'::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'extensions'
AS $function$
begin
  if _t is null then return jsonb_build_object('status','error','code','landing_disabled','message','Landing no disponible'); end if;
  return jsonb_build_object(
    'hero', (select to_jsonb(c) || jsonb_build_object(
        'hero_title', case when _lang='en' then coalesce(nullif(c.hero_title_en,''),c.hero_title) else c.hero_title end,
        'hero_subtitle', case when _lang='en' then coalesce(nullif(c.hero_subtitle_en,''),c.hero_subtitle) else c.hero_subtitle end,
        'hero_cta_label', case when _lang='en' then coalesce(nullif(c.hero_cta_label_en,''),c.hero_cta_label) else c.hero_cta_label end,
        'section_services_title', case when _lang='en' then coalesce(nullif(c.section_services_title_en,''),c.section_services_title) else c.section_services_title end,
        'section_services_subtitle', case when _lang='en' then coalesce(nullif(c.section_services_subtitle_en,''),c.section_services_subtitle) else c.section_services_subtitle end,
        'section_products_title', case when _lang='en' then coalesce(nullif(c.section_products_title_en,''),c.section_products_title) else c.section_products_title end,
        'section_products_subtitle', case when _lang='en' then coalesce(nullif(c.section_products_subtitle_en,''),c.section_products_subtitle) else c.section_products_subtitle end,
        'section_packages_title', case when _lang='en' then coalesce(nullif(c.section_packages_title_en,''),c.section_packages_title) else c.section_packages_title end,
        'section_packages_subtitle', case when _lang='en' then coalesce(nullif(c.section_packages_subtitle_en,''),c.section_packages_subtitle) else c.section_packages_subtitle end,
        'catalog_page_title', case when _lang='en' then coalesce(nullif(c.catalog_page_title_en,''),c.catalog_page_title) else c.catalog_page_title end,
        'catalog_page_subtitle', case when _lang='en' then coalesce(nullif(c.catalog_page_subtitle_en,''),c.catalog_page_subtitle) else c.catalog_page_subtitle end)
      from public.tenant_landing_config c where c.tenant_id=_t),
    'categories', coalesce((select jsonb_agg(to_jsonb(x)) from (select id,slug,
        case when _lang='en' then coalesce(nullif(c.name_en,''),c.name) else c.name end as name,
        icon_name,image_url,category_type,display_order from public.tenant_landing_categories c where c.tenant_id=_t and c.is_active and (exists (select 1 from public.tenant_landing_products p where p.tenant_id=_t and p.category_id=c.id and p.is_active and p.is_published) or exists (select 1 from public.tenant_landing_services s where s.tenant_id=_t and s.category_id=c.id and s.is_active and s.is_published)) order by display_order) x),'[]'::jsonb),
    'featured_products', coalesce((select jsonb_agg(to_jsonb(x)) from (select id,slug,
        case when _lang='en' then coalesce(nullif(name_en,''),name) else name end as name,
        case when _lang='en' then coalesce(nullif(short_description_en,''),short_description) else short_description end as short_description,
        price,compare_at_price,currency,primary_image_url from public.tenant_landing_products where tenant_id=_t and is_active and is_published order by is_featured desc, display_order limit 8) x),'[]'::jsonb),
    'featured_services', coalesce((select jsonb_agg(to_jsonb(x)) from (select id,slug,
        case when _lang='en' then coalesce(nullif(name_en,''),name) else name end as name,
        case when _lang='en' then coalesce(nullif(short_description_en,''),short_description) else short_description end as short_description,
        pricing_type,price,price_unit,primary_image_url from public.tenant_landing_services where tenant_id=_t and is_active and is_published order by is_featured desc, display_order limit 6) x),'[]'::jsonb),
    'featured_packages', coalesce((select jsonb_agg(to_jsonb(x)) from (select id,slug,
        case when _lang='en' then coalesce(nullif(name_en,''),name) else name end as name,
        case when _lang='en' then coalesce(nullif(short_description_en,''),short_description) else short_description end as short_description,
        price,compare_at_price,currency,primary_image_url,
        case when _lang='en' then coalesce(nullif(badge_label_en,''),badge_label) else badge_label end as badge_label
      from public.tenant_landing_packages where tenant_id=_t and is_active and is_published order by is_featured desc, display_order) x),'[]'::jsonb),
    'testimonials', coalesce((select jsonb_agg(to_jsonb(x)) from (select client_name,
        case when _lang='en' then coalesce(nullif(client_title_en,''),client_title) else client_title end as client_title,
        client_avatar_url,
        case when _lang='en' then coalesce(nullif(content_en,''),content) else content end as content,
        rating from public.tenant_landing_testimonials where tenant_id=_t and is_active order by display_order limit 6) x),'[]'::jsonb),
    'faqs_preview', coalesce((select jsonb_agg(to_jsonb(x)) from (select
        case when _lang='en' then coalesce(nullif(question_en,''),question) else question end as question,
        case when _lang='en' then coalesce(nullif(answer_en,''),answer) else answer end as answer,
        case when _lang='en' then coalesce(nullif(category_en,''),category) else category end as category
      from public.tenant_landing_faqs where tenant_id=_t and is_active order by display_order limit 6) x),'[]'::jsonb),
    'service_pages', coalesce((select jsonb_agg(to_jsonb(x)) from (select slug,
        case when _lang='en' then coalesce(nullif(hero->>'title_en',''),hero->>'title_es') else coalesce(nullif(hero->>'title_es',''),hero->>'title_en') end as title,
        case when _lang='en' then coalesce(nullif(hero->>'subtitle_en',''),hero->>'subtitle_es') else coalesce(nullif(hero->>'subtitle_es',''),hero->>'subtitle_en') end as subtitle,
        case when _lang='en' then coalesce(nullif(hero->>'badge_en',''),hero->>'badge_es') else coalesce(nullif(hero->>'badge_es',''),hero->>'badge_en') end as badge,
        hero->>'image_url' as image_url
      from public.tenant_service_pages where tenant_id=_t and is_active order by slug) x),'[]'::jsonb),
    'is_demo', coalesce((select is_demo_tenant from public.tenants where id=_t),false));
end $function$;

-- _landing_home_core: interna pura (la llaman _public_get_landing_home y
-- _panel_get_landing_home, ambas DEFINER). Sin EXECUTE externo.
revoke all on function public._landing_home_core(uuid, text) from public, anon, authenticated;

CREATE OR REPLACE FUNCTION public._panel_get_landing_home(_lang text DEFAULT 'es'::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'extensions'
AS $function$
begin
  return public._landing_home_core(public.current_tenant(), _lang);
end $function$;

-- _panel_get_landing_home: la consume el panel (authenticated).
revoke all on function public._panel_get_landing_home(text) from public, anon;
grant execute on function public._panel_get_landing_home(text) to authenticated;
